import React, { Component } from 'react';
import styled from 'styled-components';
import { getTriggeredAlerts, formatAlertForDisplay } from '../Utils/alertHelpers';
import { $currencySymbol } from '../Utils/Helpers';

const NotificationContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  max-width: 400px;
  
  @media (max-width: 768px) {
    top: 10px;
    right: 10px;
    left: 10px;
    max-width: none;
  }
`;

const AlertCard = styled.div`
  background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 8px 24px rgba(255, 107, 107, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  animation: slideIn 0.3s ease-out;
  
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;

const AlertHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const AlertTitle = styled.h4`
  color: white;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const AlertIcon = styled.div`
  font-size: 18px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const AlertContent = styled.div`
  color: white;
  font-size: 14px;
  line-height: 1.4;
`;

const AlertPrice = styled.div`
  font-weight: 600;
  margin: 4px 0;
`;

const AlertTime = styled.div`
  font-size: 12px;
  opacity: 0.8;
  margin-top: 8px;
`;

const DismissButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  margin-top: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

class AlertNotification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dismissedAlerts: new Set()
    };
  }

  componentDidUpdate(prevProps) {
    // Check for new triggered alerts
    if (prevProps.alerts !== this.props.alerts) {
      this.checkForNewAlerts(prevProps.alerts, this.props.alerts);
    }
  }

  checkForNewAlerts = (oldAlerts, newAlerts) => {
    const oldTriggered = getTriggeredAlerts(oldAlerts || []);
    const newTriggered = getTriggeredAlerts(newAlerts || []);
    
    // Find newly triggered alerts
    const newlyTriggered = newTriggered.filter(newAlert => 
      !oldTriggered.some(oldAlert => oldAlert.id === newAlert.id)
    );

    // Show notifications for newly triggered alerts
    newlyTriggered.forEach(alert => {
      this.showNotification(alert);
    });
  };

  showNotification = (alert) => {
    // In a real implementation, you might want to use a more sophisticated notification system
    // For now, we'll just log to console and show in the UI
    console.log('Alert triggered:', alert);
  };

  handleDismiss = (alertId) => {
    this.setState(prevState => ({
      dismissedAlerts: new Set([...prevState.dismissedAlerts, alertId])
    }));
  };

  handleClose = (alertId) => {
    this.handleDismiss(alertId);
  };

  render() {
    const { alerts = [], currency = 'USD' } = this.props;
    const { dismissedAlerts } = this.state;
    
    const triggeredAlerts = getTriggeredAlerts(alerts).filter(
      alert => !dismissedAlerts.has(alert.id)
    );

    if (triggeredAlerts.length === 0) {
      return null;
    }

    return (
      <NotificationContainer>
        {triggeredAlerts.map(alert => {
          const formattedAlert = formatAlertForDisplay(alert, currency);
          const triggeredAt = new Date(alert.triggeredAt);
          
          return (
            <AlertCard key={alert.id}>
              <AlertHeader>
                <AlertTitle>
                  <AlertIcon>🚨</AlertIcon>
                  Price Alert Triggered!
                </AlertTitle>
                <CloseButton onClick={() => this.handleClose(alert.id)}>
                  ×
                </CloseButton>
              </AlertHeader>
              
              <AlertContent>
                <div>{formattedAlert.displayText}</div>
                <AlertPrice>
                  Alert was set to trigger when {alert.coin} goes {alert.type} ${alert.price.toFixed(2)}
                </AlertPrice>
                <AlertTime>
                  Triggered at {triggeredAt.toLocaleString()}
                </AlertTime>
                
                <DismissButton onClick={() => this.handleDismiss(alert.id)}>
                  Dismiss
                </DismissButton>
              </AlertContent>
            </AlertCard>
          );
        })}
      </NotificationContainer>
    );
  }
}

export default AlertNotification;
