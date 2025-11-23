export function calculateAge(birthDate) {

    const birth = new Date(birthDate);
    const today = new Date();

    let age = today.getFullYear() - birth.getFullYear();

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
    
    const lastBirthday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (today < lastBirthday) {
        lastBirthday.setFullYear(lastBirthday.getFullYear() - 1);
    }
    
    const monthDiff = today.getMonth() - lastBirthday.getMonth();
    const dayDiff = today.getDate() - lastBirthday.getDate();
    
    return {
        years: age,
        months: monthDiff < 0 ? 12 + monthDiff : monthDiff,
        days: dayDiff < 0 ? 0 : dayDiff 
    };
}

