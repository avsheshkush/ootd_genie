export const generateCandidates = (inventory, weather, occasion, excludeIds, excludeCombos) => {
  // 1. Filtering & Exclusions
  const availableItems = inventory.filter(item => !excludeIds.includes(item.id));
  
  const slots = {
    top: [], bottom: [], dress: [], outerwear: [], shoes: [], accessories: []
  };
  
  availableItems.forEach(item => {
    if (slots[item.category]) slots[item.category].push(item);
  });
  
  // Validation Check
  if ((slots.top.length === 0 || slots.bottom.length === 0) && slots.dress.length === 0) {
    const error = new Error('INSUFFICIENT_WARDROBE');
    error.code = 'INSUFFICIENT_WARDROBE';
    throw error;
  }
  
  // 2. Candidate Generation (Pruned Combinations)
  const filterByWeather = (items) => {
    return items.filter(item => {
      if (weather.classification === 'hot' || weather.classification === 'warm') {
        if (item.category === 'outerwear' && ['heavy', 'thick', 'winter'].includes(item.subtype?.toLowerCase())) return false;
      }
      return true;
    });
  };
  
  // Prune, shuffle, slice to 15 per slot
  Object.keys(slots).forEach(key => {
    slots[key] = filterByWeather(slots[key])
      .sort(() => 0.5 - Math.random())
      .slice(0, 15);
  });
  
  const candidates = [];
  
  // Base: Top + Bottom
  slots.top.forEach(top => {
    slots.bottom.forEach(bottom => {
      candidates.push([top, bottom]);
    });
  });
  
  // Base: Dress
  slots.dress.forEach(dress => {
    candidates.push([dress]);
  });
  
  // Append optional items (Outerwear, Shoes, Accessories)
  let expandedCandidates = [];
  candidates.forEach(base => {
    expandedCandidates.push([...base]); // Just base
    
    // Add shoes if available
    if (slots.shoes.length > 0) {
      const shoe = slots.shoes[Math.floor(Math.random() * slots.shoes.length)];
      const withShoe = [...base, shoe];
      expandedCandidates.push(withShoe);
      
      // Add outerwear if available and weather is appropriate
      if (slots.outerwear.length > 0 && ['very_cold', 'cold', 'mild'].includes(weather.classification)) {
        const out = slots.outerwear[Math.floor(Math.random() * slots.outerwear.length)];
        expandedCandidates.push([...withShoe, out]);
      }
    }
  });
  
  // Filter out excluded combinations
  const validCandidates = expandedCandidates.filter(candidate => {
    const candidateIds = candidate.map(i => i.id).sort().join(',');
    return !excludeCombos.some(combo => combo.sort().join(',') === candidateIds);
  });
  
  // Shuffle and cap at 50 to prevent explosion
  const finalCandidates = validCandidates.sort(() => 0.5 - Math.random()).slice(0, 50);
  
  // 3. Deterministic Heuristic Scoring (0-100)
  const scored = finalCandidates.map(combo => {
    let score = 50; // base score
    
    let hasOuterwear = false;
    let hasLong = false;
    let hasShort = false;
    let patternCount = 0;
    let oversizedCount = 0;
    
    const categories = new Set();
    const colors = new Set();
    
    combo.forEach(item => {
      categories.add(item.category);
      if (item.category === 'outerwear') hasOuterwear = true;
      if (item.length === 'long' || item.length === 'maxi') hasLong = true;
      if (item.length === 'short' || item.length === 'cropped') hasShort = true;
      
      if (item.pattern && item.pattern !== 'solid' && item.pattern !== 'unknown') patternCount++;
      if (item.fit === 'oversized') oversizedCount++;
      
      if (item.primary_color) colors.add(item.primary_color.toLowerCase());
      
      // Occasion (20 pts)
      if (item.formality === occasion) score += 5; 
    });
    
    // Weather (25 pts)
    if (['warm', 'hot'].includes(weather.classification)) {
      if (hasOuterwear) score -= 15;
      if (hasShort) score += 10;
      if (hasLong) score -= 5;
    } else if (['cold', 'very_cold'].includes(weather.classification)) {
      if (hasOuterwear) score += 15;
      else score -= 10;
      if (hasLong) score += 10;
      if (hasShort) score -= 10;
    }
    
    // Silhouette (20 pts)
    if (oversizedCount === 1) score += 10;
    if (oversizedCount >= 2) score -= 15;
    
    // Color (15 pts)
    if (colors.size === 1 && (colors.has('white') || colors.has('beige') || colors.has('cream') || colors.has('gray'))) {
      score -= 10;
    } else {
      score += 10;
    }
    
    // Pattern Control (10 pts)
    if (patternCount === 1) score += 10;
    if (patternCount > 1) score -= 20; 
    
    // Completeness (10 pts)
    if (categories.has('shoes')) score += 5;
    if (categories.has('accessories')) score += 5;
    
    score = Math.max(0, Math.min(100, score));
    
    return { items: combo, score };
  });
  
  scored.sort((a, b) => b.score - a.score);
  
  return scored.slice(0, 10).map((c, i) => ({
    candidate_id: i,
    items: c.items,
    score: c.score
  }));
};
