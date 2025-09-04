import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import PortfolioAnalytics from '../Components/PortfolioAnalytics';
import styled from 'styled-components';

const AnalyticsPageContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
`;

const Navigation = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: rgba(255,255,255,0.05);
  border-bottom: 1px solid rgba(255,255,255,0.1);
`;

const BackButton = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #aaa;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s ease;
  
  &:hover {
    color: #21ce99;
  }
`;

const PageTitle = styled.h1`
  color: white;
  font-size: 24px;
  font-weight: 600;
  margin: 0;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const ActionButton = styled.button`
  background: rgba(255,255,255,0.1);
  color: white;
  border: 1px solid rgba(255,255,255,0.2);
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255,255,255,0.15);
    border-color: rgba(33, 206, 153, 0.3);
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  text-align: center;
`;

const EmptyStateIcon = styled.div`
  font-size: 64px;
  margin-bottom: 24px;
  opacity: 0.5;
`;

const EmptyStateTitle = styled.h2`
  color: white;
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 12px 0;
`;

const EmptyStateText = styled.p`
  color: #aaa;
  font-size: 16px;
  margin: 0 0 24px 0;
  max-width: 400px;
`;

const AddCoinButton = styled(Link)`
  background: linear-gradient(135deg, #21ce99, #00d4aa);
  color: white;
  text-decoration: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(33, 206, 153, 0.3);
  }
`;

class Analytics extends Component {
  render() {
    const { coinz, marketData, exchangeRate, currency, language } = this.props;
    const home = this.props.blockstack ? '/blockstack' : '/';
    
    // Check if user has any coins in their portfolio
    const hasCoins = coinz && Object.keys(coinz).length > 0;
    const hasMarketData = marketData && Object.keys(marketData).length > 0;

    return (
      <AnalyticsPageContainer>
        <Navigation>
          <BackButton to={home}>
            <i className="fa fa-arrow-left" aria-hidden="true"></i>
            Back to Portfolio
          </BackButton>
          
          <PageTitle>Analytics Dashboard</PageTitle>
          
          <ActionButtons>
            <ActionButton>
              <i className="fa fa-download" aria-hidden="true"></i>
              Export
            </ActionButton>
            <ActionButton>
              <i className="fa fa-share" aria-hidden="true"></i>
              Share
            </ActionButton>
          </ActionButtons>
        </Navigation>

        {!hasCoins ? (
          <EmptyState>
            <EmptyStateIcon>📊</EmptyStateIcon>
            <EmptyStateTitle>No Portfolio Data</EmptyStateTitle>
            <EmptyStateText>
              You need to add some coins to your portfolio before you can view analytics.
              Start by adding your first cryptocurrency holding.
            </EmptyStateText>
            <AddCoinButton to="/menu">
              <i className="fa fa-plus" aria-hidden="true"></i>
              Add Your First Coin
            </AddCoinButton>
          </EmptyState>
        ) : !hasMarketData ? (
          <EmptyState>
            <EmptyStateIcon>⏳</EmptyStateIcon>
            <EmptyStateTitle>Loading Market Data</EmptyStateTitle>
            <EmptyStateText>
              We're fetching the latest market data for your portfolio. 
              This may take a few moments.
            </EmptyStateText>
          </EmptyState>
        ) : (
          <PortfolioAnalytics
            coinz={coinz}
            marketData={marketData}
            exchangeRate={exchangeRate}
            currency={currency}
            language={language}
          />
        )}
      </AnalyticsPageContainer>
    );
  }
}

export default Analytics;
