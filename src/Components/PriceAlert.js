import React, { Component } from 'react';
import styled from 'styled-components';
import { 
  createPriceAlert, 
  validateAlert, 
  formatAlertForDisplay,
  getAlertsForCoin,
  toggleAlertStatus,
  deleteAlert,
  updateAlertPrice
} from '../Utils/alertHelpers';
import { $currencySymbol } from '../Utils/Helpers';

const AlertContainer = styled.div`
  background: rgba(255,255,255,0.05);
  border-radius: 12px;
  padding: 20px;
  margin: 16px 0;
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
`;

const AlertHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const AlertTitle = styled.h3`
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin: 0;
`;

const AlertForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FormRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: end;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const FormGroup = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  color: #aaa;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 6px;
`;

const Input = styled.input`
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 8px;
  padding: 12px;
  color: white;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #21ce99;
    box-shadow: 0 0 0 2px rgba(33, 206, 153, 0.2);
  }
  
  &::placeholder {
    color: #666;
  }
`;

const Select = styled.select`
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 8px;
  padding: 12px;
  color: white;
  font-size: 16px;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: #21ce99;
    box-shadow: 0 0 0 2px rgba(33, 206, 153, 0.2);
  }
  
  option {
    background: #2d2d2d;
    color: white;
  }
`;

const Button = styled.button`
  background: ${props => props.variant === 'primary' 
    ? 'linear-gradient(135deg, #21ce99, #00d4aa)' 
    : props.variant === 'danger'
    ? 'linear-gradient(135deg, #ff6b6b, #ff8e8e)'
    : 'rgba(255,255,255,0.1)'};
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(33, 206, 153, 0.3);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const AlertList = styled.div`
  margin-top: 20px;
`;

const AlertItem = styled.div`
  background: rgba(255,255,255,0.03);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  border-left: 4px solid ${props => 
    props.triggered ? '#ff6b6b' : 
    props.isActive ? '#21ce99' : '#666'};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const AlertInfo = styled.div`
  flex: 1;
`;

const AlertText = styled.div`
  color: white;
  font-weight: 600;
  margin-bottom: 4px;
`;

const AlertStatus = styled.div`
  color: ${props => 
    props.triggered ? '#ff6b6b' : 
    props.isActive ? '#21ce99' : '#666'};
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const AlertActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ErrorMessage = styled.div`
  color: #ff6b6b;
  font-size: 14px;
  margin-top: 8px;
  padding: 8px 12px;
  background: rgba(255, 107, 107, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(255, 107, 107, 0.2);
`;

const SuccessMessage = styled.div`
  color: #21ce99;
  font-size: 14px;
  margin-top: 8px;
  padding: 8px 12px;
  background: rgba(33, 206, 153, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(33, 206, 153, 0.2);
`;

class PriceAlert extends Component {
  constructor(props) {
    super(props);
    this.state = {
      coin: props.coin || '',
      price: '',
      type: 'above',
      alerts: props.alerts || [],
      error: '',
      success: '',
      isSubmitting: false
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.coin !== this.props.coin) {
      this.setState({ coin: this.props.coin || '' });
    }
    if (prevProps.alerts !== this.props.alerts) {
      this.setState({ alerts: this.props.alerts || [] });
    }
  }

  handleInputChange = (e) => {
    const { name, value } = e.target;
    this.setState({ 
      [name]: value,
      error: '',
      success: ''
    });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { coin, price, type } = this.state;
    
    // Validate input
    const validation = validateAlert(coin, price, type);
    if (!validation.isValid) {
      this.setState({ error: validation.errors.join(', ') });
      return;
    }

    this.setState({ isSubmitting: true, error: '', success: '' });

    try {
      const newAlert = createPriceAlert(coin, price, type);
      const updatedAlerts = [...this.state.alerts, newAlert];
      
      this.setState({ 
        alerts: updatedAlerts,
        price: '',
        success: `Alert created for ${coin.toUpperCase()} ${type} ${$currencySymbol(this.props.currency)}${parseFloat(price).toFixed(2)}`
      });

      // Save to parent component
      if (this.props.onAlertsChange) {
        await this.props.onAlertsChange(updatedAlerts);
      }

    } catch (error) {
      this.setState({ error: 'Failed to create alert. Please try again.' });
    } finally {
      this.setState({ isSubmitting: false });
    }
  };

  handleToggleAlert = async (alertId) => {
    try {
      const updatedAlerts = this.state.alerts.map(alert => 
        alert.id === alertId ? toggleAlertStatus(alert) : alert
      );
      
      this.setState({ alerts: updatedAlerts });
      
      if (this.props.onAlertsChange) {
        await this.props.onAlertsChange(updatedAlerts);
      }
    } catch (error) {
      this.setState({ error: 'Failed to update alert. Please try again.' });
    }
  };

  handleDeleteAlert = async (alertId) => {
    if (!window.confirm('Are you sure you want to delete this alert?')) {
      return;
    }

    try {
      const updatedAlerts = deleteAlert(this.state.alerts, alertId);
      this.setState({ alerts: updatedAlerts });
      
      if (this.props.onAlertsChange) {
        await this.props.onAlertsChange(updatedAlerts);
      }
    } catch (error) {
      this.setState({ error: 'Failed to delete alert. Please try again.' });
    }
  };

  render() {
    const { coin, price, type, alerts, error, success, isSubmitting } = this.state;
    const { currency = 'USD' } = this.props;
    const curSymbol = $currencySymbol(currency);
    
    const coinAlerts = getAlertsForCoin(alerts, coin);
    const activeAlerts = coinAlerts.filter(alert => alert.isActive && !alert.triggered);
    const triggeredAlerts = coinAlerts.filter(alert => alert.triggered);

    return (
      <AlertContainer>
        <AlertHeader>
          <AlertTitle>Price Alerts</AlertTitle>
        </AlertHeader>

        <AlertForm onSubmit={this.handleSubmit}>
          <FormRow>
            <FormGroup>
              <Label>Coin Symbol</Label>
              <Input
                type="text"
                name="coin"
                value={coin}
                onChange={this.handleInputChange}
                placeholder="e.g., BTC, ETH"
                maxLength="10"
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Price Target</Label>
              <Input
                type="number"
                name="price"
                value={price}
                onChange={this.handleInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Alert Type</Label>
              <Select
                name="type"
                value={type}
                onChange={this.handleInputChange}
              >
                <option value="above">Above</option>
                <option value="below">Below</option>
              </Select>
            </FormGroup>
            
            <Button 
              type="submit" 
              variant="primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Alert'}
            </Button>
          </FormRow>
        </AlertForm>

        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}

        {coinAlerts.length > 0 && (
          <AlertList>
            <AlertTitle style={{ marginBottom: '16px', fontSize: '16px' }}>
              Active Alerts ({activeAlerts.length})
            </AlertTitle>
            
            {coinAlerts.map(alert => {
              const formattedAlert = formatAlertForDisplay(alert, currency);
              return (
                <AlertItem 
                  key={alert.id}
                  triggered={alert.triggered}
                  isActive={alert.isActive}
                >
                  <AlertInfo>
                    <AlertText>{formattedAlert.displayText}</AlertText>
                    <AlertStatus 
                      triggered={alert.triggered}
                      isActive={alert.isActive}
                    >
                      {formattedAlert.statusText}
                    </AlertStatus>
                  </AlertInfo>
                  
                  <AlertActions>
                    <Button 
                      variant={alert.isActive ? 'secondary' : 'primary'}
                      onClick={() => this.handleToggleAlert(alert.id)}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      {alert.isActive ? 'Disable' : 'Enable'}
                    </Button>
                    <Button 
                      variant="danger"
                      onClick={() => this.handleDeleteAlert(alert.id)}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Delete
                    </Button>
                  </AlertActions>
                </AlertItem>
              );
            })}
          </AlertList>
        )}
      </AlertContainer>
    );
  }
}

export default PriceAlert;
