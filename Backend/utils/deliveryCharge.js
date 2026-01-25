/**
 * Calculate delivery charge based on floor number
 * Base charge: 20৳
 * Floors 1-5: Base charge only (20৳)
 * Floors 6-9: Base charge + 30৳ extra (50৳)
 * 
 * @param {number} floor - Floor number (1-9)
 * @returns {number} Delivery charge in ৳
 */
export const calculateDeliveryCharge = (floor) => {
    const baseCharge = 20;
    
    if (floor < 1 || floor > 9) {
        throw new Error("Floor must be between 1 and 9");
    }
    
    // Floors 1-5: Base charge only (20৳)
    // Floors 6-9: Base charge + 30৳ extra (50৳)
    if (floor >= 6 && floor <= 9) {
        return baseCharge + 30;
    }
    
    return baseCharge;
};
