import { Request, Response } from "express";
import prisma from "../utils/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const createProduct = async (req: Request, res: Response) => {
  const product = await prisma.product.create({
    data: req.body,
  });

  res.status(201).json(product);
};

export const getProducts = async (req: Request, res: Response) => {
  const products = await prisma.product.findMany();
  res.json(products);
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);

  const oldProduct = await prisma.product.findUnique({
    where: { id },
  });

  if (!oldProduct) {
    return res.status(404).json({ message: "Product not found" });
  }

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: req.body,
  });

  if (
    req.body.currentStock !== undefined &&
    req.body.currentStock !== oldProduct.currentStock
  ) {
    const diff = req.body.currentStock - oldProduct.currentStock;

    await prisma.stockMovement.create({
      data: {
        productId: id,
        quantity: Math.abs(diff),
        type: diff > 0 ? "IN" : "OUT",
        reason: "Manual Update",
        createdBy: req.user?.email || "Unknown",
      },
    });
  }

  res.json(updatedProduct);
};

export const getStockMovements = async (req: Request, res: Response) => {
  const logs = await prisma.stockMovement.findMany({
    include: {
      product: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  res.json(logs);
};