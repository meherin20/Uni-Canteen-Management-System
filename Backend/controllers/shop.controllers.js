import Shop from "../models/shop.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import { ensureShopExists, seedShopItems } from "../utils/seedShopItems.js";

export const createEditShop = async (req, res) => {
  try {
    const { name, city, state, address } = req.body;
    let image;
    if (req.file) {
      image = await uploadOnCloudinary(req.file.path);
    }
    let shop = await Shop.findOne({ owner: req.userId });
    if (!shop) {
      shop = await Shop.create({
        name,
        image,
        owner: req.userId,
        city,
        state,
        address,
      });
    } else {
      shop = await Shop.findByIdAndUpdate(
        shop._id,
        {
          name,
          image,
          owner: req.userId,
          city,
          state,
          address,
        },
        { new: true }
      );
    }

    await shop.populate("owner items");
    return res.status(201).json(shop);
  } catch (error) {
    return res.status(500).json(`Create shop failed: ${error}`);
  }
};

export const getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.userId });
    await shop.populate("owner");
    await shop.populate({
      path: "items",
      options: { sort: { createdAt: -1 } },
    });
    if (!shop) {
      return res.status(404).json("Shop not found");
    }
    return res.status(200).json(shop);
  } catch (error) {
    return res.status(500).json(`Get my shop failed: ${error}`);
  }
};

export const getAllShops = async (req, res) => {
  try {
    // Ensure all standard shops exist and are seeded
    const standardShops = ["Olympia Kitchen", "Khans Kitchen", "Brew", "Neptune", "CP"];
    for (const shopName of standardShops) {
      await ensureShopExists(shopName);
    }
    
    // Fetch all shops with their items
    let shops = await Shop.find().populate({
      path: 'items',
      options: { sort: { createdAt: -1 } }
    }).populate('owner');
    
    // Remove duplicate items from each shop
    shops = shops.map(shop => {
      if (shop.items && shop.items.length > 0) {
        const seenNames = new Set();
        const uniqueItems = [];
        
        for (const item of shop.items) {
          const normalizedName = item.name?.toLowerCase().trim();
          if (normalizedName && !seenNames.has(normalizedName)) {
            seenNames.add(normalizedName);
            uniqueItems.push(item);
          }
        }
        
        shop.items = uniqueItems;
      }
      return shop;
    });
    
    return res.status(200).json(shops);
  } catch (error) {
    return res.status(500).json(`Get all shops failed: ${error}`);
  }
};

export const getShopByCity = async (req, res) => {
  try {
    const { city } = req.params;
    
    // Ensure all standard shops exist and are seeded
    const standardShops = ["Olympia Kitchen", "Khans Kitchen", "Brew", "Neptune", "CP"];
    for (const shopName of standardShops) {
      await ensureShopExists(shopName);
    }
    
    // Fetch shops after seeding
    let shops = await Shop.find({ city: { $regex: new RegExp(`${city}$`, "i") } }).populate({
      path: 'items',
      options: { sort: { createdAt: -1 } }
    });
    
    // Remove duplicate items from each shop
    shops = shops.map(shop => {
      if (shop.items && shop.items.length > 0) {
        const seenNames = new Set();
        const uniqueItems = [];
        
        for (const item of shop.items) {
          const normalizedName = item.name?.toLowerCase().trim();
          if (normalizedName && !seenNames.has(normalizedName)) {
            seenNames.add(normalizedName);
            uniqueItems.push(item);
          }
        }
        
        shop.items = uniqueItems;
      }
      return shop;
    });
    
    if(!shops || shops.length === 0){
      return res.status(404).json("No shops found in this city");
    }
    return res.status(200).json(shops);
  } catch (error) {
    return res.status(500).json(`Get shops by city failed: ${error}`);
  } 
}
