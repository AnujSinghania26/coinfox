import React, { Component } from 'react';
import Highcharts from 'highcharts';

class EnhancedChart extends Component {
  constructor(props) {
    super(props);
    this.chart = null;
    this.state = {
      chartData: props.data || []
    };
  }

  componentDidMount() {
    this.fetchChartData();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.data !== this.props.data || 
        prevProps.exchangeRate !== this.props.exchangeRate ||
        prevProps.chartType !== this.props.chartType ||
        prevProps.ticker !== this.props.ticker) {
      this.fetchChartData();
    }
  }

  componentWillUnmount() {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  fetchChartData = () => {
    const { ticker, chartType, exchangeRate = 1 } = this.props;
    
    if (chartType === 'portfolio') {
      // For portfolio charts, use the provided data
      this.renderChart();
      return;
    }

    if (!ticker) {
      return;
    }

    // Fetch historical data for individual coin charts
    const currency = "USD";
    const endpoint = `https://min-api.cryptocompare.com/data/histoday?aggregate=1&e=CCCAGG&extraParams=CryptoCompare&fsym=${ticker.toUpperCase()}&limit=365&tryConversion=false&tsym=${currency}`;

    fetch(endpoint)
      .then((res) => res.json())
      .then((res) => {
        if (res.Response === "Success") {
          const chartData = res.Data.map((day) => {
            const fixDate = day.time * 1000;
            const closingPrice = day.close * exchangeRate;
            return [fixDate, closingPrice];
          });
          
          this.setState({ chartData }, () => {
            this.renderChart();
          });
        } else {
          console.log('Chart data fetch failed');
          this.renderChart(); // Render with empty data
        }
      })
      .catch((error) => {
        console.log('Error fetching chart data:', error);
        this.renderChart(); // Render with empty data
      });
  };

  calculateMovingAverage = (data, period) => {
    if (data.length < period) return [];
    
    const ma = [];
    for (let i = period - 1; i < data.length; i++) {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j][1];
      }
      ma.push([data[i][0], sum / period]);
    }
    return ma;
  };

  calculateRSI = (data, period = 14) => {
    if (data.length < period + 1) return [];
    
    const rsi = [];
    const gains = [];
    const losses = [];
    
    // Calculate price changes
    for (let i = 1; i < data.length; i++) {
      const change = data[i][1] - data[i - 1][1];
      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
    }
    
    // Calculate initial averages
    let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
    let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;
    
    // Calculate RSI
    for (let i = period; i < gains.length; i++) {
      avgGain = (avgGain * (period - 1) + gains[i]) / period;
      avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
      
      const rs = avgGain / avgLoss;
      const rsiValue = 100 - (100 / (1 + rs));
      
      rsi.push([data[i + 1][0], rsiValue]);
    }
    
    return rsi;
  };

  renderChart = () => {
    const { chartType = 'price', exchangeRate = 1, ticker, currency = 'USD' } = this.props;
    const { chartData } = this.state;
    
    if (!chartData || chartData.length === 0) {
      return;
    }

    // Adjust data for exchange rate
    const adjustedData = chartData.map(point => [point[0], point[1] * exchangeRate]);
    
    let chartOptions = {
      credits: false,
      chart: {
        height: 400,
        backgroundColor: 'transparent',
        style: {
          fontFamily: 'inherit'
        }
      },
      title: {
        text: `${ticker} ${chartType === 'price' ? 'Price' : 'Portfolio Value'} Chart`,
        style: {
          color: '#fff'
        }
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
      yAxis: [{
        title: {
          text: chartType === 'price' ? `Price (${currency})` : `Portfolio Value (${currency})`,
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
      }],
      legend: {
        itemStyle: {
          color: '#aaa'
        }
      },
      plotOptions: {
        line: {
          marker: {
            radius: 2
          },
          lineWidth: 2
        },
        area: {
          marker: {
            radius: 2
          },
          lineWidth: 2
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        borderColor: '#21ce99',
        style: {
          color: 'white'
        },
        shared: true,
        crosshairs: true
      },
      series: []
    };

    if (chartType === 'price') {
      // Price chart with technical indicators
      const ma20 = this.calculateMovingAverage(adjustedData, 20);
      const ma50 = this.calculateMovingAverage(adjustedData, 50);
      const rsi = this.calculateRSI(adjustedData);

      chartOptions.series = [
        {
          type: 'area',
          name: `${ticker} Price`,
          data: adjustedData,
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
          }
        },
        {
          type: 'line',
          name: 'MA 20',
          data: ma20,
          color: '#ff6b6b',
          lineWidth: 1
        },
        {
          type: 'line',
          name: 'MA 50',
          data: ma50,
          color: '#6c5ce7',
          lineWidth: 1
        }
      ];

      // Add RSI subplot
      chartOptions.yAxis.push({
        title: {
          text: 'RSI',
          style: {
            color: '#777'
          }
        },
        top: '60%',
        height: '35%',
        lineColor: '#777',
        tickColor: '#777',
        gridLineColor: '#777',
        labels: {
          style: {
            color: '#777'
          }
        },
        plotBands: [{
          from: 70,
          to: 100,
          color: 'rgba(255, 107, 107, 0.1)',
          label: {
            text: 'Overbought',
            style: {
              color: '#ff6b6b'
            }
          }
        }, {
          from: 0,
          to: 30,
          color: 'rgba(33, 206, 153, 0.1)',
          label: {
            text: 'Oversold',
            style: {
              color: '#21ce99'
            }
          }
        }]
      });

      chartOptions.series.push({
        type: 'line',
        name: 'RSI',
        data: rsi,
        color: '#ffd93d',
        yAxis: 1,
        lineWidth: 1
      });

    } else if (chartType === 'portfolio') {
      // Portfolio value chart
      chartOptions.series = [
        {
          type: 'area',
          name: 'Portfolio Value',
          data: adjustedData,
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
          }
        }
      ];
    }

    // Destroy existing chart
    if (this.chart) {
      this.chart.destroy();
    }

    // Create new chart
    this.chart = new Highcharts.Chart(this.props.containerId || 'enhanced-chart', chartOptions);
  };

  render() {
    return (
      <div>
        <div id={this.props.containerId || 'enhanced-chart'}></div>
      </div>
    );
  }
}

export default EnhancedChart;
