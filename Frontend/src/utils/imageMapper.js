// Centralized image mapping utility for better performance
import bhortaImg from "../assets/bhortas.jpeg";
import khichuriDimImg from "../assets/Egg-Khichuri.png";
import friedRiceImg from "../assets/friedrice.png";
import machImg from "../assets/mach.png";
import khichuriMurgiImg from "../assets/khichurimurgi.png";
import teheriImg from "../assets/teheri.png";
import polaoRoastImg from "../assets/polao-roast.png";
import shadaBhatImg from "../assets/shadabhaat.png";
import chowmeinImg from "../assets/chowmein.png";
import shormaImg from "../assets/shorma.png";
import pizzaImg from "../assets/pizza.png";
import burgerImg from "../assets/burger.png";
import sandwichImg from "../assets/sandwich.png";
import chickenRollImg from "../assets/chickenroll.png";
import pattiesImg from "../assets/patties.png";
import chickenFryImg from "../assets/chcknfry.png";
import chickenLollipopImg from "../assets/lolly.png";
import chickenBallImg from "../assets/ball.png";
import chickenNuggetsImg from "../assets/nugget.png";
import singaraImg from "../assets/shingara.png";
import brownieImg from "../assets/brownie.png";
import blackCoffeeImg from "../assets/blackcoffee.png";
import latteImg from "../assets/lattee.png";
import chocoMelloImg from "../assets/chocomelo.png";

// Generic images for items without specific images
import image1 from "../assets/image1.webp";
import image2 from "../assets/image2.jpg";
import image3 from "../assets/image3.jpeg";
import image4 from "../assets/image4.jpg";
import image5 from "../assets/image5.jpg";

// Shop images
import olympiaImg from "../assets/olympia.png";
import khansImg from "../assets/khanspic.png";
import brewImg from "../assets/brew.png";
import neptuneImg from "../assets/neptune.png";
import cpImg from "../assets/cp.png";

// Memoized shop image map
const shopImageMap = {
    "Olympia Kitchen": olympiaImg,
    "Khans Kitchen": khansImg,
    "Brew": brewImg,
    "Neptune": neptuneImg,
    "CP": cpImg
};

// Helper function to check if image is an uploaded Cloudinary image
const isUploadedImage = (imageUrl) => {
    if (!imageUrl || typeof imageUrl !== 'string') return false;
    // Check if it's a Cloudinary URL (uploaded image)
    return imageUrl.includes('cloudinary.com') || 
           imageUrl.includes('res.cloudinary.com') ||
           (!imageUrl.includes('via.placeholder.com') && !imageUrl.includes('placeholder'));
};

// Item image mapping function - optimized with early returns
export const getItemImage = (itemName, defaultImage) => {
    // If there's an uploaded image (Cloudinary URL), use it directly - don't override
    if (isUploadedImage(defaultImage)) {
        return defaultImage;
    }
    
    if (!itemName) return defaultImage;
    
    const normalizedName = itemName.toLowerCase().trim();
    
    // Neptune Kitchen items - check these FIRST to ensure correct images
    if (normalizedName === 'singara' || normalizedName.includes('singara') || normalizedName.includes('shingara')) {
        return singaraImg;
    }
    if (normalizedName === 'porota' || normalizedName === 'paratha' || normalizedName.includes('porota') || normalizedName.includes('paratha')) {
        // Use a different generic image for Porota to distinguish from Singara
        return image1; // Different image for Porota
    }
    if (normalizedName === 'dal bhaji' || (normalizedName.includes('dal') && normalizedName.includes('bhaji'))) {
        // Use a different generic image for Dal Bhaji
        return image2; // Different image for Dal Bhaji
    }
    if (normalizedName === 'jilapi' || normalizedName === 'jalebi' || normalizedName.includes('jilapi') || normalizedName.includes('jalebi')) {
        // Use a different generic image for Jilapi (not brownie)
        return image3; // Different image for Jilapi
    }
    if (normalizedName === 'dudh cha' || normalizedName === 'dudh chai' || (normalizedName.includes('dudh') && normalizedName.includes('cha'))) {
        // Use black coffee image for dudh cha (similar drink)
        return blackCoffeeImg;
    }
    if (normalizedName === 'lemon cha' || normalizedName === 'lemon chai' || (normalizedName.includes('lemon') && normalizedName.includes('cha'))) {
        // Use a different generic image for Lemon Cha
        return image4; // Different image for Lemon Cha
    }
    
    // CP Kitchen items - check these before generic chicken items (order matters!)
    if (normalizedName === 'chicken ball' || (normalizedName.includes('chicken') && normalizedName.includes('ball') && !normalizedName.includes('nugget'))) {
        return chickenBallImg;
    }
    if (normalizedName === 'chicken nuggets' || normalizedName.includes('nuggets')) {
        return chickenNuggetsImg;
    }
    if (normalizedName === 'chicken lollipop' || normalizedName.includes('lollipop')) {
        return chickenLollipopImg;
    }
    if (normalizedName === 'chicken fry' || (normalizedName.includes('chicken') && normalizedName.includes('fry') && !normalizedName.includes('fried rice'))) {
        return chickenFryImg;
    }
    
    // Brew Kitchen items
    if (normalizedName === 'black coffee' || (normalizedName.includes('black') && normalizedName.includes('coffee'))) {
        return blackCoffeeImg;
    }
    if (normalizedName === 'latte' || normalizedName.includes('latte')) {
        return latteImg;
    }
    if (normalizedName === 'choco mello' || normalizedName.includes('choco mello') || normalizedName.includes('chocomelo')) {
        return chocoMelloImg;
    }
    if (normalizedName === 'brownie' || normalizedName.includes('brownie')) {
        return brownieImg;
    }
    
    // Check specific items (most common)
    if (normalizedName === 'chawmein' || normalizedName === 'chowmein' || normalizedName.includes('chawmein') || normalizedName.includes('chowmein')) {
        return chowmeinImg;
    }
    if (normalizedName === 'shorma' || normalizedName === 'shawarma' || normalizedName.includes('shorma') || normalizedName.includes('shawarma')) {
        return shormaImg;
    }
    if (normalizedName === 'pizza' || normalizedName.includes('pizza')) {
        return pizzaImg;
    }
    if (normalizedName === 'burger' || normalizedName.includes('burger')) {
        return burgerImg;
    }
    if (normalizedName === 'sandwich' || normalizedName.includes('sandwich')) {
        return sandwichImg;
    }
    if (normalizedName === 'chicken roll' || normalizedName.includes('chicken roll') || normalizedName.includes('chickenroll')) {
        return chickenRollImg;
    }
    if (normalizedName === 'patties' || normalizedName === 'patis' || normalizedName.includes('patties') || normalizedName.includes('patis')) {
        return pattiesImg;
    }
    if (normalizedName.includes('bhorta')) {
        return bhortaImg;
    }
    if (normalizedName.includes('khichuri') && normalizedName.includes('dim')) {
        return khichuriDimImg;
    }
    if (normalizedName.includes('khichuri') && normalizedName.includes('murgi')) {
        return khichuriMurgiImg;
    }
    if (normalizedName.includes('fried rice') || (normalizedName.includes('fried') && normalizedName.includes('rice'))) {
        return friedRiceImg;
    }
    if (normalizedName === 'mach' || normalizedName.includes('mach')) {
        return machImg;
    }
    if (normalizedName.includes('teheri')) {
        return teheriImg;
    }
    if (normalizedName.includes('polao') && normalizedName.includes('roast')) {
        return polaoRoastImg;
    }
    if (normalizedName.includes('shada bhat')) {
        return shadaBhatImg;
    }
    
    return defaultImage;
};

// Shop image mapper
export const getShopImage = (shopName) => {
    return shopImageMap[shopName] || null;
};

// Batch process items with images
export const mapItemsWithImages = (items) => {
    return items.map(item => {
        // getItemImage will:
        // 1. Return uploaded Cloudinary images as-is (preserve owner's uploaded images)
        // 2. Replace placeholder URLs with mapped local images
        // 3. Use mapped images if no image exists
        const mappedImage = getItemImage(item.name, item.image || null);
        return {
            ...item,
            image: mappedImage || "https://via.placeholder.com/400x200?text=Food+Image"
        };
    });
};
