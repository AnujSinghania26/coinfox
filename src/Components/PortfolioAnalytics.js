import React, { Component } from 'react';
import styled from 'styled-components';
import Highcharts from 'highcharts';
import EnhancedChart from './EnhancedChart';
import { 
  calculatePortfolioMetrics, 
  calculateDiversificationMetrics, 
  getRiskAssessment 
} from '../Utils/alertHelpers';
import { $numberWithCommas, $currencySymbol } from '../Utils/Helpers';

const AnalyticsContainer = styled.div`
  padding: 24px;
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  min-height: 100vh;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: 700;
  margin: 0;
  background: linear-gradient(135deg, #21ce99, #00d4aa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const MetricCard = styled.div`
  background: rgba(255,255,255,0.05);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    border-color: rgba(33, 206, 153, 0.3);
    box-shadow: 0 8px 24px rgba(0,0,0,0.3);
  }
`;

const MetricHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const MetricTitle = styled.h3`
  color: #aaa;
  font-size: 14px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0;
`;

const MetricIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: ${props => props.color || 'linear-gradient(135deg, #21ce99, #00d4aa)'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
`;

const MetricValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: white;
  margin-bottom: 8px;
`;

const MetricChange = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: ${props => props.isPositive ? '#21ce99' : '#ff6b6b'};
`;

const ChartsSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 32px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled.div`
  background: rgba(255,255,255,0.05);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
`;

const ChartTitle = styled.h3`
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 20px 0;
`;

const PerformanceTable = styled.div`
  background: rgba(255,255,255,0.05);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  margin-bottom: 32px;
`;

const TableTitle = styled.h3`
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 20px 0;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.th`
  color: #aaa;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255,255,255,0.1);
`;

const TableRow = styled.tr`
  &:hover {
    background: rgba(255,255,255,0.02);
  }
`;

const TableCell = styled.td`
  color: white;
  font-size: 14px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255,255,255,0.05);
`;

const PositiveValue = styled.span`
  color: #21ce99;
`;

const NegativeValue = styled.span`
  color: #ff6b6b;
`;

const RiskSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
`;

const RiskCard = styled.div`
  background: rgba(255,255,255,0.05);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
`;

const RiskTitle = styled.h4`
  color: white;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 12px 0;
`;

const RiskContent = styled.p`
  color: #aaa;
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
`;

const RiskLevel = styled.div`
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: ${props => {
    switch (props.level) {
      case 'High': return 'linear-gradient(135deg, #ff6b6b, #ff8e8e)';
      case 'Medium': return 'linear-gradient(135deg, #ffd93d, #ffed4e)';
      default: return 'linear-gradient(135deg, #21ce99, #00d4aa)';
    }
  }};
  color: white;
  margin-bottom: 12px;
`;

class PortfolioAnalytics extends Component {
  constructor(props) {
    super(props);
    this.state = {
      portfolioMetrics: null,
      diversificationMetrics: null,
      riskAssessment: null,
      chartData: null
    };
  }

  componentDidMount() {
    this.calculateAnalytics();
    this.fetchHistoricalData();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.coinz !== this.props.coinz || 
        prevProps.marketData !== this.props.marketData ||
        prevProps.exchangeRate !== this.props.exchangeRate) {
      this.calculateAnalytics();
    }
  }

  calculateAnalytics = () => {
    const { coinz, marketData, exchangeRate = 1 } = this.props;
    
    if (!coinz || !marketData || Object.keys(coinz).length === 0) {
      return;
    }

    const portfolioMetrics = calculatePortfolioMetrics(coinz, marketData, exchangeRate);
    const diversificationMetrics = calculateDiversificationMetrics(portfolioMetrics.coinMetrics);
    const riskAssessment = getRiskAssessment(portfolioMetrics, diversificationMetrics);

    this.setState({
      portfolioMetrics,
      diversificationMetrics,
      riskAssessment
    });
  };

  fetchHistoricalData = async () => {
    // Simulate fetching historical portfolio data
    // In a real implementation, this would fetch from an API
    const mockData = this.generateMockHistoricalData();
    this.setState({ chartData: mockData });
  };

  generateMockHistoricalData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
      const value = 10000 + (Math.random() - 0.5) * 2000 + (30 - i) * 100;
      data.push([date.getTime(), Math.max(0, value)]);
    }
    
    return data;
  };

  renderPerformanceChart = () => {
    const { chartData } = this.state;
    const { currency = 'USD' } = this.props;
    const curSymbol = $currencySymbol(currency);

    if (!chartData) return null;

    const options = {
      credits: false,
      chart: {
        height: 300,
        backgroundColor: 'transparent',
        style: {
          fontFamily: 'inherit'
        }
      },
      title: {
        text: ''
      },
      xAxis: {
        type: 'datetime',
        lineColor: '#777',
        tickColor: '#777',
        gridLineColor: '#777',
        labels: {
          style: {
            color: '#777'
          }
        }
      },
      yAxis: {
        title: {
          text: `Portfolio Value (${curSymbol})`,
          style: {
            color: '#777'
          }
        },
        lineColor: '#777',
        tickColor: '#777',
        gridLineColor: '#777',
        labels: {
          style: {
            color: '#777'
          }
        }
      },
      legend: {
        enabled: false
      },
      plotOptions: {
        area: {
          color: '#21ce99',
          fillColor: {
            linearGradient: {
              x1: 0,
              y1: 0,
              x2: 0,
              y2: 1
            },
            stops: [
              [0, '#21ce99'],
              [1, 'rgba(33, 206, 153, 0.1)']
            ]
          },
          marker: {
            radius: 3
          },
          lineWidth: 2,
          states: {
            hover: {
              lineWidth: 3
            }
          }
        }
      },
      series: [{
        type: 'area',
        name: 'Portfolio Value',
        data: chartData
      }],
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        borderColor: '#21ce99',
        style: {
          color: 'white'
        },
        formatter: function() {
          return `<b>${curSymbol}${$numberWithCommas(this.y.toFixed(2))}</b><br/>${new Date(this.x).toLocaleDateString()}`;
        }
      }
    };

    return new Highcharts.Chart('performance-chart', options);
  };

  renderAllocationChart = () => {
    const { portfolioMetrics } = this.state;
    const { currency = 'USD' } = this.props;
    const curSymbol = $currencySymbol(currency);

    if (!portfolioMetrics || !portfolioMetrics.coinMetrics) return null;

    const data = portfolioMetrics.coinMetrics.map(coin => ({
      name: coin.coin,
      y: coin.currentValue,
      color: coin.returnPercentage >= 0 ? '#21ce99' : '#ff6b6b'
    }));

    const options = {
      credits: false,
      chart: {
        type: 'pie',
        height: 300,
        backgroundColor: 'transparent'
      },
      title: {
        text: ''
      },
      plotOptions: {
        pie: {
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {
            enabled: true,
            format: '<b>{point.name}</b>: {point.percentage:.1f}%',
            style: {
              color: 'white'
            }
          },
          showInLegend: true
        }
      },
      legend: {
        itemStyle: {
          color: '#aaa'
        }
      },
      series: [{
        name: 'Allocation',
        data: data
      }],
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        borderColor: '#21ce99',
        style: {
          color: 'white'
        },
        formatter: function() {
          return `<b>${this.point.name}</b><br/>${curSymbol}${$numberWithCommas(this.point.y.toFixed(2))}<br/>${this.point.percentage.toFixed(1)}%`;
        }
      }
    };

    return new Highcharts.Chart('allocation-chart', options);
  };

  componentDidUpdate(prevProps, prevState) {
    if (this.state.portfolioMetrics && this.state.portfolioMetrics !== prevState.portfolioMetrics) {
      // Render charts after metrics are calculated
      setTimeout(() => {
        this.renderPerformanceChart();
        this.renderAllocationChart();
      }, 100);
    }
  }

  render() {
    const { portfolioMetrics, diversificationMetrics, riskAssessment } = this.state;
    const { currency = 'USD' } = this.props;
    const curSymbol = $currencySymbol(currency);

    if (!portfolioMetrics) {
      return (
        <AnalyticsContainer>
          <Header>
            <Title>Portfolio Analytics</Title>
          </Header>
          <div style={{ color: '#aaa', textAlign: 'center', padding: '40px' }}>
            Loading analytics...
          </div>
        </AnalyticsContainer>
      );
    }

    const { totalValue, totalBasis, totalReturn, totalReturnPercentage, bestPerformer, worstPerformer } = portfolioMetrics;

    return (
      <AnalyticsContainer>
        <Header>
          <Title>Portfolio Analytics</Title>
        </Header>

        <MetricsGrid>
          <MetricCard>
            <MetricHeader>
              <MetricTitle>Total Portfolio Value</MetricTitle>
              <MetricIcon>💰</MetricIcon>
            </MetricHeader>
            <MetricValue>{curSymbol}{$numberWithCommas(totalValue.toFixed(2))}</MetricValue>
            <MetricChange isPositive={totalReturn >= 0}>
              {totalReturn >= 0 ? '↗' : '↘'} {totalReturnPercentage.toFixed(2)}% total return
            </MetricChange>
          </MetricCard>

          <MetricCard>
            <MetricHeader>
              <MetricTitle>Total Return</MetricTitle>
              <MetricIcon color="linear-gradient(135deg, #6c5ce7, #a29bfe)">📈</MetricIcon>
            </MetricHeader>
            <MetricValue style={{ color: totalReturn >= 0 ? '#21ce99' : '#ff6b6b' }}>
              {curSymbol}{$numberWithCommas(totalReturn.toFixed(2))}
            </MetricValue>
            <MetricChange isPositive={totalReturn >= 0}>
              {totalReturn >= 0 ? '↗' : '↘'} {totalReturnPercentage.toFixed(2)}%
            </MetricChange>
          </MetricCard>

          <MetricCard>
            <MetricHeader>
              <MetricTitle>Best Performer</MetricTitle>
              <MetricIcon color="linear-gradient(135deg, #21ce99, #00d4aa)">🚀</MetricIcon>
            </MetricHeader>
            <MetricValue>{bestPerformer?.coin || 'N/A'}</MetricValue>
            <MetricChange isPositive={true}>
              ↗ {bestPerformer?.returnPercentage.toFixed(2) || '0'}%
            </MetricChange>
          </MetricCard>

          <MetricCard>
            <MetricHeader>
              <MetricTitle>Worst Performer</MetricTitle>
              <MetricIcon color="linear-gradient(135deg, #ff6b6b, #ff8e8e)">📉</MetricIcon>
            </MetricHeader>
            <MetricValue>{worstPerformer?.coin || 'N/A'}</MetricValue>
            <MetricChange isPositive={false}>
              ↘ {worstPerformer?.returnPercentage.toFixed(2) || '0'}%
            </MetricChange>
          </MetricCard>
        </MetricsGrid>

        <ChartsSection>
          <ChartCard>
            <ChartTitle>Portfolio Performance (30 Days)</ChartTitle>
            <EnhancedChart
              data={this.state.chartData}
              chartType="portfolio"
              exchangeRate={this.props.exchangeRate}
              currency={this.props.currency}
              containerId="performance-chart"
            />
          </ChartCard>
          
          <ChartCard>
            <ChartTitle>Asset Allocation</ChartTitle>
            <div id="allocation-chart"></div>
          </ChartCard>
        </ChartsSection>

        <PerformanceTable>
          <TableTitle>Coin Performance</TableTitle>
          <Table>
            <thead>
              <tr>
                <TableHeader>Coin</TableHeader>
                <TableHeader>Current Value</TableHeader>
                <TableHeader>Cost Basis</TableHeader>
                <TableHeader>Return</TableHeader>
                <TableHeader>Return %</TableHeader>
              </tr>
            </thead>
            <tbody>
              {portfolioMetrics.coinMetrics.map((coin, index) => (
                <TableRow key={index}>
                  <TableCell>{coin.coin}</TableCell>
                  <TableCell>{curSymbol}{$numberWithCommas(coin.currentValue.toFixed(2))}</TableCell>
                  <TableCell>{curSymbol}{$numberWithCommas(coin.costValue.toFixed(2))}</TableCell>
                  <TableCell>
                    {coin.returnAmount >= 0 ? (
                      <PositiveValue>{curSymbol}{$numberWithCommas(coin.returnAmount.toFixed(2))}</PositiveValue>
                    ) : (
                      <NegativeValue>{curSymbol}{$numberWithCommas(coin.returnAmount.toFixed(2))}</NegativeValue>
                    )}
                  </TableCell>
                  <TableCell>
                    {coin.returnPercentage >= 0 ? (
                      <PositiveValue>{coin.returnPercentage.toFixed(2)}%</PositiveValue>
                    ) : (
                      <NegativeValue>{coin.returnPercentage.toFixed(2)}%</NegativeValue>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </PerformanceTable>

        {diversificationMetrics && riskAssessment && (
          <RiskSection>
            <RiskCard>
              <RiskTitle>Diversification Metrics</RiskTitle>
              <RiskContent>
                <strong>Number of Holdings:</strong> {diversificationMetrics.numberOfHoldings}<br/>
                <strong>Top Holding:</strong> {diversificationMetrics.topHoldingPercentage.toFixed(1)}%<br/>
                <strong>Concentration Index:</strong> {diversificationMetrics.herfindahlIndex}<br/>
                <strong>Risk Level:</strong> {diversificationMetrics.concentrationRisk}
              </RiskContent>
            </RiskCard>

            <RiskCard>
              <RiskTitle>Risk Assessment</RiskTitle>
              <RiskLevel level={riskAssessment.riskLevel}>{riskAssessment.riskLevel} Risk</RiskLevel>
              <RiskContent>
                {riskAssessment.recommendation}
                {riskAssessment.riskFactors.length > 0 && (
                  <>
                    <br/><br/><strong>Risk Factors:</strong>
                    <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                      {riskAssessment.riskFactors.map((factor, index) => (
                        <li key={index} style={{ color: '#ff6b6b' }}>{factor}</li>
                      ))}
                    </ul>
                  </>
                )}
              </RiskContent>
            </RiskCard>
          </RiskSection>
        )}
      </AnalyticsContainer>
    );
  }
}

export default PortfolioAnalytics;
