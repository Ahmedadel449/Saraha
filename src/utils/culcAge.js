export function calculateAge(birthDate) {
    // Parse the birth date
    const birth = new Date(birthDate);
    const today = new Date();
    
    // Calculate the difference in years
    let age = today.getFullYear() - birth.getFullYear();
    
    // Adjust if birthday hasn't occurred yet this year
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    
    return age;
}

export function calculateAgeDetails(birthDate) {
    const birth = new Date(birthDate);
    const today = new Date();
    
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    
    // Optional: Calculate months and days since last birthday
    const lastBirthday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (today < lastBirthday) {
        lastBirthday.setFullYear(lastBirthday.getFullYear() - 1);
    }
    
    const monthDiff = today.getMonth() - lastBirthday.getMonth();
    const dayDiff = today.getDate() - lastBirthday.getDate();
    
    return {
        years: age,
        months: monthDiff < 0 ? 12 + monthDiff : monthDiff,
        days: dayDiff < 0 ? 0 : dayDiff // Simplified day calculation
    };
}

// Usage
// const ageDetails = calculateAge("2001-03-12"); 
// console.log(`You are ${ageDetails} years`);