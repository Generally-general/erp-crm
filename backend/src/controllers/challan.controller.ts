import { Request, Response } from "express";
import prisma from "../utils/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const createChallan = async (req: AuthRequest, res: Response) => {
  try {
    const { customerId, items, status } = req.body;

    if (!customerId || !items || items.length === 0) {
      return res.status(400).json({
        message: "Customer and at least one product are required",
      });
    }

    const challanNumber = `CH-${Date.now()}`;

    let totalQuantity = 0;

    const challanItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: Number(item.productId) },
      });

      if (!product) {
        return res.status(404).json({
          message: `Product ${item.productId} not found`,
        });
      }

      if (item.quantity <= 0) {
        return res.status(400).json({
          message: "Quantity must be greater than 0",
        });
      }

      totalQuantity += item.quantity;

      challanItems.push({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        unitPrice: product.unitPrice,
        quantity: item.quantity,
      });
    }

    const challan = await prisma.challan.create({
      data: {
        challanNumber,
        customerId: Number(customerId),
        totalQuantity,
        status: "DRAFT",
        createdBy: req.user?.email || "Unknown",

        items: {
          create: challanItems,
        },
      },
      include: {
        customer: true,
        items: true,
      },
    });

    return res.status(201).json(challan);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to create challan",
    });
  }
};

export const getChallans = async (req: Request, res: Response) => {
  const challans = await prisma.challan.findMany({
    include: {
      customer: true,
      items: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  res.json(challans);
};

export const getChallan = async (req: Request, res: Response) => {
  const challan = await prisma.challan.findUnique({
    where: {
      id: Number(req.params.id),
    },
    include: {
      customer: true,
      items: true,
    },
  });

  if (!challan) {
    return res.status(404).json({
      message: "Challan not found",
    });
  }

  res.json(challan);
};

export const confirmChallan = async (req: Request, res: Response) => {
  try {
    const challanId = Number(req.params.id);

    const challan = await prisma.challan.findUnique({
      where: { id: challanId },
      include: {
        items: true,
      },
    });

    if (!challan) {
      return res.status(404).json({
        message: "Challan not found",
      });
    }

    if (challan.status !== "DRAFT") {
      return res.status(400).json({
        message: "Only draft challans can be confirmed",
      });
    }

    // Check stock first
    for (const item of challan.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return res.status(404).json({
          message: `Product ${item.productId} not found`,
        });
      }

      if (product.currentStock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.currentStock}, Required: ${item.quantity}`,
        });
      }
    }

    // Update everything atomically
    const result = await prisma.$transaction(async (tx) => {
      for (const item of challan.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: {
              decrement: item.quantity,
            },
          },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantity: item.quantity,
            type: "OUT",
            reason: `Sales Challan ${challan.challanNumber}`,
            createdBy: challan.createdBy,
          },
        });
      }

      return tx.challan.update({
        where: { id: challanId },
        data: {
          status: "CONFIRMED",
        },
        include: {
          customer: true,
          items: true,
        },
      });
    });

    res.json(result);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to confirm challan",
    });
  }
};