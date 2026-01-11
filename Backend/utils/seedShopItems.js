import Shop from "../models/shop.model.js";
import Item from "../models/item.model.js";
import User from "../models/user.model.js";

// Kitchen menu data
const kitchenMenus = {
    "Olympia Kitchen": [
        { name: "Fried Rice + Chicken Curry", price: 120, category: "Fast Food", foodType: "NonVeg" },
        { name: "Khichuri + Dim", price: 60, category: "Fast Food", foodType: "Veg" },
        { name: "Khichuri + Murgi", price: 90, category: "Fast Food", foodType: "NonVeg" },
        { name: "Teheri", price: 120, category: "Fast Food", foodType: "NonVeg" },
        { name: "Polao + Roast", price: 120, category: "Fast Food", foodType: "NonVeg" },
        { name: "Shada Bhat (plate)", price: 20, category: "Fast Food", foodType: "Veg" },
        { name: "Bhorta (Shutki / Aloo / 12 Mishali)", price: 10, category: "Fast Food", foodType: "Veg" },
        { name: "Mach", price: 50, category: "Fast Food", foodType: "NonVeg" }
    ],
    "Khans Kitchen": [
        { name: "Patties", price: 50, category: "Snacks", foodType: "Veg" },
        { name: "Chicken Roll", price: 30, category: "Fast Food", foodType: "NonVeg" },
        { name: "Sandwich", price: 45, category: "Sandwiches", foodType: "Veg" },
        { name: "Burger", price: 50, category: "Burgers", foodType: "NonVeg" },
        { name: "Pizza", price: 50, category: "Fast Food", foodType: "Veg" },
        { name: "Shorma", price: 70, category: "Fast Food", foodType: "NonVeg" },
        { name: "Chawmein", price: 40, category: "Chinese", foodType: "Veg" }
    ],
    "Brew": [
        { name: "Black Coffee", price: 25, category: "Drinks", foodType: "Veg" },
        { name: "Latte", price: 40, category: "Drinks", foodType: "Veg" },
        { name: "Choco Mello", price: 50, category: "Drinks", foodType: "Veg" },
        { name: "Brownie", price: 40, category: "Desserts", foodType: "Veg" }
    ],
    "Neptune": [
        { name: "Singara", price: 10, category: "Snacks", foodType: "Veg" },
        { name: "Porota", price: 20, category: "Snacks", foodType: "Veg" },
        { name: "Dal Bhaji", price: 20, category: "Snacks", foodType: "Veg" },
        { name: "Jilapi", price: 10, category: "Desserts", foodType: "Veg" },
        { name: "Lemon Cha", price: 10, category: "Drinks", foodType: "Veg" },
        { name: "Dudh Cha", price: 10, category: "Drinks", foodType: "Veg" }
    ],
    "CP": [
        { name: "Chicken Ball", price: 30, category: "Fast Food", foodType: "NonVeg" },
        { name: "Burger", price: 150, category: "Burgers", foodType: "NonVeg" },
        { name: "Chicken Nuggets", price: 40, category: "Fast Food", foodType: "NonVeg" },
        { name: "Chicken Lollipop", price: 50, category: "Fast Food", foodType: "NonVeg" },
        { name: "Chicken Fry", price: 80, category: "Fast Food", foodType: "NonVeg" }
    ]
};

// Shop images mapping
const shopImages = {
    "Olympia Kitchen": "https://via.placeholder.com/400x300?text=Olympia+Kitchen",
    "Khans Kitchen": "https://via.placeholder.com/400x300?text=Khans+Kitchen",
    "Brew": "https://via.placeholder.com/400x300?text=Brew",
    "Neptune": "https://via.placeholder.com/400x300?text=Neptune",
    "CP": "https://via.placeholder.com/400x300?text=CP"
};

// Function to seed items for a specific shop
export const seedShopItems = async (shopName, shopId) => {
    try {
        const menuItems = kitchenMenus[shopName];
        if (!menuItems) {
            return; // Shop not in our menu list
        }

        const shop = await Shop.findById(shopId);
        if (!shop) {
            return;
        }

        // Update shop image if it's a placeholder
        if (shopImages[shopName] && (!shop.image || shop.image.includes('placeholder'))) {
            shop.image = shopImages[shopName];
            await shop.save();
        }

        // Get all existing items for this shop to check for duplicates
        const existingItems = await Item.find({ shop: shopId });
        const existingItemNames = new Set(existingItems.map(item => item.name.toLowerCase().trim()));
        
        // Create items that don't exist
        for (const itemData of menuItems) {
            const normalizedName = itemData.name.toLowerCase().trim();
            
            // Check if item already exists (case-insensitive)
            if (!existingItemNames.has(normalizedName)) {
                // Create item with placeholder image
                const item = await Item.create({
                    name: itemData.name,
                    image: "https://via.placeholder.com/300x200?text=" + encodeURIComponent(itemData.name),
                    shop: shopId,
                    category: itemData.category,
                    price: itemData.price,
                    foodType: itemData.foodType
                });

                // Add item to shop's items array if not already there
                if (!shop.items.some(id => id.toString() === item._id.toString())) {
                    shop.items.push(item._id);
                }
                
                // Add to our set to prevent duplicates in this loop
                existingItemNames.add(normalizedName);
            }
        }
        
        // Clean up shop.items array to remove any duplicate references
        const uniqueItemIds = [...new Set(shop.items.map(id => id.toString()))];
        shop.items = uniqueItemIds.map(id => shop.items.find(itemId => itemId.toString() === id)).filter(Boolean);

        await shop.save();
        return true;
    } catch (error) {
        console.error(`Error seeding items for ${shopName}:`, error);
        return false;
    }
};

// Function to ensure shop exists and is fully seeded
export const ensureShopExists = async (shopName) => {
    try {
        let shop = await Shop.findOne({ name: shopName });
        
        if (!shop) {
            // Create default owner if it doesn't exist
            let defaultOwner = await User.findOne({ email: "owner@uiu.edu" });
            if (!defaultOwner) {
                const bcrypt = (await import("bcryptjs")).default;
                defaultOwner = await User.create({
                    fullName: "Default Owner",
                    email: "owner@uiu.edu",
                    password: await bcrypt.hash("password123", 10),
                    mobileNumber: "01700000000",
                    role: "owner"
                });
            }

            // Create the shop
            shop = await Shop.create({
                name: shopName,
                image: shopImages[shopName] || "https://via.placeholder.com/400x300?text=" + encodeURIComponent(shopName),
                owner: defaultOwner._id,
                city: "UIU Campus",
                state: "Dhaka",
                address: "Ground Floor, UIU Food Court",
                items: []
            });
        }

        // Seed items for this shop
        await seedShopItems(shopName, shop._id);
        
        return shop;
    } catch (error) {
        console.error(`Error ensuring shop exists for ${shopName}:`, error);
        return null;
    }
};

export default seedShopItems;
