# 🌅 Dawn Edge

A high-probability morning runner scanner for low-float premarket gappers.

## Features

- Scans 7,000+ stocks for low-float candidates (< 20M shares)
- Filters for premarket gaps ≥ 5%
- Calculates probability scores based on gap %, relative volume, and float size
- Displays top 8 runners with TradingView links

## Setup

1. Get a [Financial Modeling Prep](https://financialmodelingprep.com/) API key (Premium recommended)
2. Deploy to Streamlit Cloud
3. Add your FMP API key as a secret named `FMP_KEY`

## Usage

Run the scan between **7:45–8:30 AM ET** for best premarket data.

## Tech Stack

- Streamlit
- Pandas
- Requests
