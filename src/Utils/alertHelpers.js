// Alert utility functions for Coinfox portfolio tracker

/**
 * Generate unique alert ID
 */
export const generateAlertId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * Create a new price alert object
 */
export const createPriceAlert = (coin, price, type, isActive = true) => {
  return {
    id: generateAlertId(),
    coin: coin.toUpperCase(),
    price: parseFloat(price),
    type: type, // 'above' or 'below'
    isActive: isActive,
    triggered: false,
    createdAt: new Date().toISOString(),
    triggeredAt: null
  };
};

/**
 * Check if an alert should be triggered based on current price
 */
export const checkAlertTrigger = (alert, currentPrice) => {
  if (!alert.isActive || alert.triggered) {
    return false;
  }

  const price = parseFloat(currentPrice);
  const alertPrice = parseFloat(alert.price);

  if (alert.type === 'above' && price >= alertPrice) {
    return true;
  }
  
  if (alert.type === 'below' && price <= alertPrice) {
    return true;
  }

  return false;
};

/**
 * Get all alerts for a specific coin
 */
export const getAlertsForCoin = (alerts, coin) => {
  return alerts.filter(alert => alert.coin === coin.toUpperCase());
};

/**
 * Get active alerts
 */
export const getActiveAlerts = (alerts) => {
  return alerts.filter(alert => alert.isActive && !alert.triggered);
};

/**
 * Get triggered alerts
 */
export const getTriggeredAlerts = (alerts) => {
  return alerts.filter(alert => alert.triggered);
};

/**
 * Mark alert as triggered
 */
export const triggerAlert = (alert) => {
  return {
    ...alert,
    triggered: true,
    triggeredAt: new Date().toISOString()
  };
};

/**
 * Toggle alert active status
 */
export const toggleAlertStatus = (alert) => {
  return {
    ...alert,
    isActive: !alert.isActive
  };
};

/**
 * Delete alert by ID
 */
export const deleteAlert = (alerts, alertId) => {
  return alerts.filter(alert => alert.id !== alertId);
};

/**
 * Update alert price
 */
export const updateAlertPrice = (alert, newPrice) => {
  return {
    ...alert,
    price: parseFloat(newPrice)
  };
};

/**
 * Validate alert data
 */
export const validateAlert = (coin, price, type) => {
  const errors = [];

  if (!coin || coin.trim() === '') {
    errors.push('Coin symbol is required');
  }

  if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
    errors.push('Valid price is required');
  }

  if (!type || !['above', 'below'].includes(type)) {
    errors.push('Alert type must be "above" or "below"');
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
};

/**
 * Format alert for display
 */
export const formatAlertForDisplay = (alert, currency = 'USD') => {
  const currencySymbol = currency === 'USD' ? '$' : currency;
  const typeText = alert.type === 'above' ? 'above' : 'below';
  const statusText = alert.triggered ? 'Triggered' : (alert.isActive ? 'Active' : 'Inactive');
  
  return {
    ...alert,
    displayText: `${alert.coin} ${typeText} ${currencySymbol}${alert.price.toFixed(2)}`,
    statusText: statusText
  };
};

/**
 * Calculate portfolio performance metrics
 */
export const calculatePortfolioMetrics = (coinz, marketData, exchangeRate = 1) => {
  let totalValue = 0;
  let totalBasis = 0;
  let bestPerformer = null;
  let worstPerformer = null;
  let bestReturn = -Infinity;
  let worstReturn = Infinity;
  const coinMetrics = [];

  for (const coin in coinz) {
    const coinData = coinz[coin];
    const marketInfo = marketData[coin];
    
    if (marketInfo && marketInfo.ticker) {
      const currentPrice = marketInfo.ticker.price * exchangeRate;
      const costBasis = coinData.cost_basis;
      const hodl = coinData.hodl;
      
      const currentValue = currentPrice * hodl;
      const costValue = costBasis * hodl;
      const returnAmount = currentValue - costValue;
      const returnPercentage = costValue > 0 ? (returnAmount / costValue) * 100 : 0;
      
      totalValue += currentValue;
      totalBasis += costValue;
      
      const coinMetric = {
        coin: coin.toUpperCase(),
        currentValue,
        costValue,
        returnAmount,
        returnPercentage,
        hodl,
        currentPrice,
        costBasis
      };
      
      coinMetrics.push(coinMetric);
      
      if (returnPercentage > bestReturn) {
        bestReturn = returnPercentage;
        bestPerformer = coinMetric;
      }
      
      if (returnPercentage < worstReturn) {
        worstReturn = returnPercentage;
        worstPerformer = coinMetric;
      }
    }
  }

  const totalReturn = totalValue - totalBasis;
  const totalReturnPercentage = totalBasis > 0 ? (totalReturn / totalBasis) * 100 : 0;

  return {
    totalValue,
    totalBasis,
    totalReturn,
    totalReturnPercentage,
    bestPerformer,
    worstPerformer,
    coinMetrics: coinMetrics.sort((a, b) => b.returnPercentage - a.returnPercentage)
  };
};

/**
 * Calculate portfolio diversification metrics
 */
export const calculateDiversificationMetrics = (coinMetrics) => {
  const totalValue = coinMetrics.reduce((sum, coin) => sum + coin.currentValue, 0);
  
  if (totalValue === 0) {
    return {
      herfindahlIndex: 0,
      concentrationRisk: 'Low',
      topHoldingPercentage: 0,
      numberOfHoldings: 0
    };
  }

  // Calculate Herfindahl-Hirschman Index for concentration
  const herfindahlIndex = coinMetrics.reduce((sum, coin) => {
    const percentage = (coin.currentValue / totalValue) * 100;
    return sum + Math.pow(percentage, 2);
  }, 0);

  // Calculate top holding percentage
  const topHolding = coinMetrics.reduce((max, coin) => 
    coin.currentValue > max.currentValue ? coin : max, coinMetrics[0]);
  const topHoldingPercentage = (topHolding.currentValue / totalValue) * 100;

  // Determine concentration risk
  let concentrationRisk = 'Low';
  if (herfindahlIndex > 2500) {
    concentrationRisk = 'High';
  } else if (herfindahlIndex > 1500) {
    concentrationRisk = 'Medium';
  }

  return {
    herfindahlIndex: Math.round(herfindahlIndex),
    concentrationRisk,
    topHoldingPercentage: Math.round(topHoldingPercentage * 100) / 100,
    numberOfHoldings: coinMetrics.length
  };
};

/**
 * Get risk assessment based on portfolio metrics
 */
export const getRiskAssessment = (portfolioMetrics, diversificationMetrics) => {
  const { totalReturnPercentage } = portfolioMetrics;
  const { concentrationRisk, topHoldingPercentage } = diversificationMetrics;
  
  let riskLevel = 'Low';
  let riskFactors = [];

  // High concentration risk
  if (concentrationRisk === 'High' || topHoldingPercentage > 50) {
    riskLevel = 'High';
    riskFactors.push('High portfolio concentration');
  }

  // High volatility (extreme returns)
  if (Math.abs(totalReturnPercentage) > 50) {
    if (riskLevel === 'Low') riskLevel = 'Medium';
    riskFactors.push('High volatility');
  }

  // Many holdings but still concentrated
  if (diversificationMetrics.numberOfHoldings > 10 && topHoldingPercentage > 30) {
    if (riskLevel === 'Low') riskLevel = 'Medium';
    riskFactors.push('Over-diversification with concentration');
  }

  return {
    riskLevel,
    riskFactors,
    recommendation: getRiskRecommendation(riskLevel, riskFactors)
  };
};

/**
 * Get risk management recommendations
 */
const getRiskRecommendation = (riskLevel, riskFactors) => {
  switch (riskLevel) {
    case 'High':
      return 'Consider diversifying your portfolio and reducing position sizes in top holdings.';
    case 'Medium':
      return 'Monitor your portfolio concentration and consider rebalancing if needed.';
    default:
      return 'Your portfolio shows good diversification. Continue monitoring market conditions.';
  }
};
