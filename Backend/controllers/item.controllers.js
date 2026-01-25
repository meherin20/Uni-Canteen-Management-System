import Item from "../models/item.model.js";
import Shop from "../models/shop.model.js";
import User from "../models/user.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import { seedShopItems } from "../utils/seedShopItems.js";

export const addItem = async (req, res) => {
  try {
    const { name, category, foodType, price, shopId } = req.body;
    let image;
    if (req.file) {
      image = await uploadOnCloudinary(req.file.path);
    }
    
    // If shopId is provided, use it; otherwise use owner's shop
    let shop;
    if (shopId) {
      shop = await Shop.findById(shopId);
    } else {
      shop = await Shop.findOne({ owner: req.userId });
    }
    
    if (!shop) {
      return res.status(400).json({ message: "Shop not found" });
    }
    
    const item = await Item.create({
      name,
      image,
      shop: shop._id,
      category,
      foodType,
      price,
    });

    shop.items.push(item._id);
    await shop.save();
    await shop.populate("owner");
    await shop.populate({
      path: "items",
      options: { sort: { createdAt: -1 } },
    })
    return res.status(201).json(shop);
  } catch (error) {
    return res.status(500).json(`Add item failed: ${error}`);
  }
};

export const editItem = async (req, res) => {
  try {
    const itemId = req.params.itemId;
    
    // Extract data from request body (FormData fields)
    const name = req.body?.name;
    const category = req.body?.category;
    const foodType = req.body?.foodType;
    const price = req.body?.price;
    
    // Fast validation
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: "Item name is required" });
    }
    if (!category || typeof category !== 'string') {
      return res.status(400).json({ message: "Category is required" });
    }
    if (!foodType || typeof foodType !== 'string') {
      return res.status(400).json({ message: "Food type is required" });
    }
    if (!price) {
      return res.status(400).json({ message: "Price is required" });
    }
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) {
      return res.status(400).json({ message: "Valid price is required" });
    }
    
    // Get existing item with only image field (faster query)
    const existingItem = await Item.findById(itemId).select('image shop').lean();
    if (!existingItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Build update object
    const updateData = {
      name: name.trim(),
      category,
      foodType,
      price: priceNum,
    };

    // Handle image upload (only if new file provided)
    if (req.file) {
      try {
        const uploadedImage = await uploadOnCloudinary(req.file.path);
        if (!uploadedImage) {
          return res.status(500).json({ message: "Failed to upload image. Please try again." });
        }
        updateData.image = uploadedImage;
      } catch (uploadError) {
        console.error("Image upload error:", uploadError);
        return res.status(500).json({ message: "Failed to upload image. Please check your Cloudinary configuration or try again." });
      }
    } else {
      // Preserve existing image
      if (!existingItem.image) {
        return res.status(400).json({ message: "Item image is required. Please upload an image." });
      }
      updateData.image = existingItem.image;
    }

    // Update the item
    let item;
    try {
      item = await Item.findByIdAndUpdate(
        itemId,
        updateData,
        { new: true, runValidators: true }
      ).lean();

      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
    } catch (updateError) {
      if (updateError.name === 'ValidationError') {
        const validationErrors = Object.values(updateError.errors).map(err => err.message).join(', ');
        return res.status(400).json({ 
          message: `Validation failed: ${validationErrors}` 
        });
      }
      throw updateError;
    }

    // Optimized shop lookup - use item's shop reference directly
    const shopId = item.shop || existingItem.shop;
    let shop = null;
    
    if (shopId) {
      // Fast query with limited populate - only get what we need
      shop = await Shop.findById(shopId)
        .populate({
          path: "items",
          select: "name price category foodType image",
          options: { sort: { createdAt: -1 }, limit: 100 } // Limit items for faster response
        })
        .populate("owner", "fullName email")
        .lean();
    }

    // Fallback: find shop by owner (but don't populate items to save time)
    if (!shop) {
      shop = await Shop.findOne({ owner: req.userId })
        .populate({
          path: "items",
          select: "name price category foodType image",
          options: { sort: { createdAt: -1 }, limit: 100 }
        })
        .populate("owner", "fullName email")
        .lean();
    }

    // Return shop if found, otherwise return success with item ID
    if (shop) {
      return res.status(200).json(shop);
    }

    // Last resort: return minimal success response
    return res.status(200).json({ 
      _id: item._id,
      name: item.name,
      message: "Item updated successfully"
    });

  } catch (error) {
    console.error("Edit item error:", error.message);
    const errorMessage = error.message || "An unexpected error occurred";
    return res.status(500).json({ 
      message: `Edit item failed: ${errorMessage}`
    });
  }
};


export const getItemById = async (req, res) => {
  try {
    const itemId = req.params.itemId;
    const item = await Item.findById(itemId)
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    return res.status(200).json(item);
  } catch (error) {
    return res.status(500).json(`Get item failed: ${error}`);
  }
};

export const deleteItem = async (req, res) => {
  try {
    const itemId = req.params.itemId;
    
    // First, find the item to get its shop reference
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Get the shop from the item's reference
    const shopId = item.shop;
    if (!shopId) {
      return res.status(400).json({ message: "Item does not belong to any shop" });
    }

    // Find the shop
    let shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    // Verify the user has permission (either owner of shop or owner account)
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Allow deletion if user is owner of the shop OR if user is the default owner account
    const isShopOwner = shop.owner && shop.owner.toString() === req.userId;
    const isDefaultOwner = user.email === "owner@uiu.edu" || user.role === "owner";
    
    if (!isShopOwner && !isDefaultOwner) {
      return res.status(403).json({ message: "You don't have permission to delete items from this shop" });
    }

    // Delete the item
    await Item.findByIdAndDelete(itemId);

    // Remove item reference from shop's items array
    shop.items = shop.items.filter(i => i.toString() !== itemId);
    await shop.save();

    // Populate and return updated shop
    await shop.populate({
      path: "items",
      options: { sort: { createdAt: -1 } },
    });
    await shop.populate("owner", "fullName email");

    return res.status(200).json(shop);
  } catch (error) {
    console.error("Delete item error:", error);
    return res.status(500).json({ message: `Delete item failed: ${error.message || error}` });
  }
};

export const getItemsByShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const shop = await Shop.findById(shopId);
    
    if (shop) {
      // Ensure shop items are seeded
      await seedShopItems(shop.name, shopId);
    }
    
    // Get items and remove duplicates by name (case-insensitive)
    const allItems = await Item.find({ shop: shopId }).sort({ createdAt: -1 });
    
    // Remove duplicates - keep only the first occurrence of each item name
    const seenNames = new Set();
    const uniqueItems = [];
    
    for (const item of allItems) {
      const normalizedName = item.name.toLowerCase().trim();
      if (!seenNames.has(normalizedName)) {
        seenNames.add(normalizedName);
        uniqueItems.push(item);
      }
    }
    
    return res.status(200).json(uniqueItems);
  } catch (error) {
    return res.status(500).json(`Get items by shop failed: ${error}`);
  }
};

export const searchItems = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim().length === 0) {
      return res.status(200).json([]);
    }
    
    const searchTerm = query.trim();
    
    // Only search in the 5 specific kitchens
    const allowedShopNames = ["Olympia Kitchen", "Khans Kitchen", "Brew", "Neptune", "CP"];
    
    // Find shops by name
    const shops = await Shop.find({
      name: { $in: allowedShopNames }
    }).select('_id name image').lean();
    
    if (shops.length === 0) {
      return res.status(200).json([]);
    }
    
    const shopIds = shops.map(shop => shop._id);
    
    // Create a map of shop ID to shop info for quick lookup
    const shopMap = new Map();
    shops.forEach(shop => {
      shopMap.set(shop._id.toString(), shop);
    });
    
    // Search items by name (case-insensitive) only from the allowed shops
    const items = await Item.find({
      name: { $regex: searchTerm, $options: 'i' },
      shop: { $in: shopIds }
    })
    .populate({
      path: 'shop',
      select: 'name _id image'
    })
    .limit(20)
    .lean();
    
    // Remove duplicates by item name and shop combination
    const seen = new Set();
    const uniqueItems = [];
    
    for (const item of items) {
      // Double-check that shop is in allowed list
      if (!item.shop || !shopMap.has(item.shop._id.toString())) {
        continue;
      }
      
      const key = `${item.name.toLowerCase().trim()}_${item.shop._id}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueItems.push({
          _id: item._id,
          name: item.name,
          price: item.price,
          image: item.image,
          shop: {
            _id: item.shop._id,
            name: item.shop.name,
            image: item.shop.image
          }
        });
      }
    }
    
    return res.status(200).json(uniqueItems);
  } catch (error) {
    console.error("Search items error:", error);
    return res.status(500).json(`Search items failed: ${error.message || error}`);
  }
};