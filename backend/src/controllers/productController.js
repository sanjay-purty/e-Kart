import Product from "../models/Product.js";
import productsData from "../data/products.js";
import mongoose from "mongoose";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    // If DB is not connected, filter the local data
    if (mongoose.connection.readyState !== 1) {
      console.log("Serving products from MOCK DATA");
      const keyword = req.query.keyword?.trim().toLowerCase();
      const category = req.query.category?.trim().toLowerCase();

      const filteredProducts = productsData.filter((product) => {
        const matchesKeyword =
          !keyword ||
          [product.name, product.description, product.category]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(keyword));

        const matchesCategory =
          !category || product.category?.toLowerCase() === category;
        return matchesKeyword && matchesCategory;
      });

      return res.json(filteredProducts);
    }

    const searchKeyword = req.query.keyword?.trim();
    const keyword = searchKeyword
      ? {
          $or: [
            {
              name: {
                $regex: escapeRegex(searchKeyword),
                $options: "i",
              },
            },
            {
              description: {
                $regex: escapeRegex(searchKeyword),
                $options: "i",
              },
            },
            {
              category: {
                $regex: escapeRegex(searchKeyword),
                $options: "i",
              },
            },
          ],
        }
      : {};

    const category = req.query.category ? { category: req.query.category } : {};

    const products = await Product.find({ ...keyword, ...category });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Server Error fetching products" });
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error fetching product" });
  }
};

// @desc    Fetch all categories
// @route   GET /api/products/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Product.find().distinct("category");
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Server Error fetching categories" });
  }
};

export { getProducts, getProductById, getCategories };
