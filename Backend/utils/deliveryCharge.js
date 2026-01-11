/**
 * Calculate delivery charge based on floor number
 * Base charge: 20৳
 * Additional charge: 5৳ per floor above ground floor
 * 
 * @param {number} floor - Floor number (1-9)
 * @returns {number} Delivery charge in ৳
 */
export const calculateDeliveryCharge = (floor) => {
    const baseCharge = 20;
    const chargePerFloor = 5;
    
    if (floor < 1 || floor > 9) {
        throw new Error("Floor must be between 1 and 9");
    }
    
    // Floor 1 is ground floor, so no additional charge
    // Floor 2+ adds 5৳ per floor above ground
    const additionalCharge = floor > 1 ? (floor - 1) * chargePerFloor : 0;
    
    return baseCharge + additionalCharge;
};
