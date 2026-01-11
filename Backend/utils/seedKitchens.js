import mongoose from "mongoose";
import dotenv from "dotenv";
import Shop from "../models/shop.model.js";
import Item from "../models/item.model.js";
import User from "../models/user.model.js";
import connectDb from "../config/db.js";

dotenv.config();

const kitchens = [
    {
        name: "Olympia Kitchen",
        items: [
            { name: "Fried Rice + Chicken Curry", price: 120, category: "Fast Food", foodType: "NonVeg" },
            { name: "Khichuri + Dim", price: 60, category: "Fast Food", foodType: "Veg" },
            { name: "Khichuri + Murgi", price: 90, category: "Fast Food", foodType: "NonVeg" },
            { name: "Teheri", price: 120, category: "Fast Food", foodType: "NonVeg" },
            { name: "Polao + Roast", price: 120, category: "Fast Food", foodType: "NonVeg" },
            { name: "Shada Bhat (plate)", price: 20, category: "Fast Food", foodType: "Veg" },
            { name: "Bhorta (Shutki / Aloo / 12 Mishali)", price: 10, category: "Fast Food", foodType: "Veg" },
            { name: "Mach", price: 50, category: "Fast Food", foodType: "NonVeg" }
        ]
    },
    {
        name: "Khans Kitchen",
        items: [
            { name: "Patties", price: 50, category: "Snacks", foodType: "Veg" },
            { name: "Chicken Roll", price: 30, category: "Fast Food", foodType: "NonVeg" },
            { name: "Sandwich", price: 45, category: "Sandwiches", foodType: "Veg" },
            { name: "Burger", price: 50, category: "Burgers", foodType: "NonVeg" },
            { name: "Pizza", price: 50, category: "Fast Food", foodType: "Veg" },
            { name: "Shorma", price: 70, category: "Fast Food", foodType: "NonVeg" },
            { name: "Chawmein", price: 40, category: "Chinese", foodType: "Veg" }
        ]
    },
    {
        name: "Brew",
        items: [
            { name: "Black Coffee", price: 25, category: "Drinks", foodType: "Veg" },
            { name: "Latte", price: 40, category: "Drinks", foodType: "Veg" },
            { name: "Choco Mello", price: 50, category: "Drinks", foodType: "Veg" },
            { name: "Brownie", price: 40, category: "Desserts", foodType: "Veg" }
        ]
    },
    {
        name: "Neptune",
        items: [
            { name: "Singara", price: 10, category: "Snacks", foodType: "Veg" },
            { name: "Porota", price: 20, category: "Snacks", foodType: "Veg" },
            { name: "Dal Bhaji", price: 20, category: "Snacks", foodType: "Veg" },
            { name: "Jilapi", price: 10, category: "Desserts", foodType: "Veg" },
            { name: "Lemon Cha", price: 10, category: "Drinks", foodType: "Veg" },
            { name: "Dudh Cha", price: 10, category: "Drinks", foodType: "Veg" }
        ]
    },
    {
        name: "CP",
        items: [
            { name: "Chicken Ball", price: 30, category: "Fast Food", foodType: "NonVeg" },
            { name: "Burger", price: 150, category: "Burgers", foodType: "NonVeg" },
            { name: "Chicken Nuggets", price: 40, category: "Fast Food", foodType: "NonVeg" },
            { name: "Chicken Lollipop", price: 50, category: "Fast Food", foodType: "NonVeg" },
            { name: "Chicken Fry", price: 80, category: "Fast Food", foodType: "NonVeg" }
        ]
    }
];

const seedKitchens = async () => {
    try {
        await connectDb();
        console.log("Connected to database");

        // Create a default owner user if it doesn't exist (for seeding)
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

        // Clear existing shops and items (optional - comment out if you want to keep existing data)
        // await Shop.deleteMany({});
        // await Item.deleteMany({});

        for (const kitchen of kitchens) {
            // Check if shop already exists
            let shop = await Shop.findOne({ name: kitchen.name });
            
            if (!shop) {
                // Create shop
                shop = await Shop.create({
                    name: kitchen.name,
                    image: "https://via.placeholder.com/400x300?text=" + encodeURIComponent(kitchen.name),
                    owner: defaultOwner._id,
                    city: "UIU Campus",
                    state: "Dhaka",
                    address: "Ground Floor, UIU Food Court",
                    items: []
                });
                console.log(`Created shop: ${kitchen.name}`);
            }

            // Create items for this shop
            for (const itemData of kitchen.items) {
                const existingItem = await Item.findOne({
                    name: itemData.name,
                    shop: shop._id
                });

                if (!existingItem) {
                    const item = await Item.create({
                        name: itemData.name,
                        image: "https://via.placeholder.com/300x200?text=" + encodeURIComponent(itemData.name),
                        shop: shop._id,
                        category: itemData.category,
                        price: itemData.price,
                        foodType: itemData.foodType
                    });

                    shop.items.push(item._id);
                    console.log(`  Created item: ${itemData.name}`);
                }
            }

            await shop.save();
        }

        console.log("Kitchen seeding completed!");
        process.exit(0);
    } catch (error) {
        console.error("Error seeding kitchens:", error);
        process.exit(1);
    }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    seedKitchens();
}

export default seedKitchens;
