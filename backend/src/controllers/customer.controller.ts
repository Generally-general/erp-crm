import { Request, Response } from "express";
import prisma from "../utils/prisma";

export const createCustomer = async (req: Request, res: Response) => {
  const {
    name,
    mobile,
    email,
    businessName,
    gstNumber,
    customerType,
    address,
    status,
    followUpDate,
    notes,
  } = req.body;

  const customer = await prisma.customer.create({
    data: {
      name,
      mobile,
      email,
      businessName,
      gstNumber,
      customerType,
      address,
      status,
      followUpDate: followUpDate
        ? new Date(followUpDate)
        : null,
      notes,
    },
  });

  res.status(201).json(customer);
};

export const getCustomers = async (req: Request, res: Response) => {
  const search = (req.query.search as string) || "";

  const customers = await prisma.customer.findMany({
    where: {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { businessName: { contains: search, mode: "insensitive" } },
        { mobile: { contains: search } },
      ],
    },
  });

  res.json(customers);
};

export const getCustomer = async (req: Request, res: Response) => {
  const customer = await prisma.customer.findUnique({
    where: { id: Number(req.params.id) },
  });

  if (!customer)
    return res.status(404).json({ message: "Customer not found" });

  res.json(customer);
};

export const updateCustomer = async (req: Request, res: Response) => {
  const customer = await prisma.customer.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });

  res.json(customer);
};

export const addFollowUp = async (req: Request, res: Response) => {
  try {
    const { notes, followUpDate } = req.body;

    if (!followUpDate) {
      return res.status(400).json({
        message: "Follow-up date is required",
      });
    }

    const customer = await prisma.customer.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        notes,
        followUpDate: new Date(followUpDate),
      },
    });

    res.json(customer);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to save follow-up",
    });
  }
};