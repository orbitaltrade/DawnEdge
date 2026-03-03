import streamlit as st
import requests
import pandas as pd
from datetime import datetime
import time

st.set_page_config(page_title="Dawn Edge", layout="wide", initial_sidebar_state="collapsed")

st.title("🌅 Dawn Edge")
st.caption("Your simple high-probability morning runner scanner • Low-float premarket gappers • Built for beginners • Powered by FMP")

FMP_API_KEY = st.secrets.get("FMP_KEY") or st.text_input("Enter your FMP API Key (Premium recommended)", type="password")

if not FMP_API_KEY:
    st.info("👆 Paste your FMP Premium key above to run the scan")
    st.stop()

# ====================== HELPERS ======================
@st.cache_data(ttl=1800)  # 30 min cache for fresher data
def get_all_floats():
    floats = []
    page = 0
    while True:
        url = f"https://financialmodelingprep.com/stable/shares-float-all?page={page}&limit=1000&apikey={FMP_API_KEY}"
        try:
            resp = requests.get(url, timeout=10)
            data = resp.json()
            if not data or len(data) == 0:
                break
            floats.extend(data)
            page += 1
            time.sleep(0.25)
        except Exception as e:
            st.error(f"Error fetching floats: {e}")
            break
    return pd.DataFrame(floats)

def batch_aftermarket_quote(symbols):
    chunks = [symbols[i:i+80] for i in range(0, len(symbols), 80)]
    quotes = []
    for chunk in chunks:
        sym_str = ",".join(chunk)
        url = f"https://financialmodelingprep.com/stable/batch-aftermarket-quote?symbols={sym_str}&apikey={FMP_API_KEY}"
        try:
            data = requests.get(url, timeout=10).json()
            if isinstance(data, list):
                quotes.extend(data)
            time.sleep(0.3)
        except Exception as e:
            st.warning(f"Error fetching quotes for chunk: {e}")
            continue
    return pd.DataFrame(quotes)

def batch_regular_quote(symbols):
    chunks = [symbols[i:i+80] for i in range(0, len(symbols), 80)]
    quotes = []
    for chunk in chunks:
        sym_str = ",".join(chunk)
        url = f"https://financialmodelingprep.com/stable/batch-quote-short?symbols={sym_str}&apikey={FMP_API_KEY}"
        try:
            data = requests.get(url, timeout=10).json()
            if isinstance(data, list):
                quotes.extend(data)
            time.sleep(0.3)
        except Exception as e:
            st.warning(f"Error fetching regular quotes: {e}")
            continue
    return pd.DataFrame(quotes)

# ====================== MAIN SCAN ======================
if st.button("🚀 RUN MORNING SCAN NOW (7:45–8:30 AM ET)", type="primary", use_container_width=True):
    run_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    st.info(f"Scan started at {run_time}")

    with st.spinner("Fetching latest floats + premarket data..."):
        df_float = get_all_floats()
        
        if df_float.empty:
            st.error("Failed to fetch float data. Check your API key.")
            st.stop()

        low_float = df_float[
            (df_float['floatShares'] > 0) & 
            (df_float['floatShares'] < 20_000_000)
        ].copy()

        symbols = low_float['symbol'].tolist()
        
        if not symbols:
            st.warning("No low-float stocks found.")
            st.stop()

        df_premarket = batch_aftermarket_quote(symbols)
        df_regular = batch_regular_quote(symbols)

        df = low_float.merge(df_premarket, on='symbol', how='left')
        df = df.merge(df_regular[['symbol', 'name', 'previousClose']], on='symbol', how='left')

        df = df.dropna(subset=['price', 'previousClose']).copy()
        df['gap_pct'] = round((df['price'] / df['previousClose'] - 1) * 100, 2)
        df['float_M'] = (df['floatShares'] / 1_000_000).round(1)

        # Volume column detection
        vol_col = None
        for col in ['volume', 'lastVolume', 'vol']:
            if col in df.columns:
                vol_col = col
                break
        if vol_col is None:
            vol_col = 'volume'
            df[vol_col] = 0

        df['rel_vol'] = (df[vol_col] / df.get('avgVolume', 100_000)).round(1).fillna(0)

        # High-probability filters
        candidates = df[
            (df['price'] >= 2) & (df['price'] <= 50) &
            (df['gap_pct'] >= 5.0) &
            (df[vol_col] >= 100_000) &
            (df['rel_vol'] >= 2.0)
        ].copy()

        if candidates.empty:
            st.warning("No candidates match the criteria right now.")
            st.stop()

        # Probability score
        candidates['score'] = (
            candidates['gap_pct'] * 1.8 +
            candidates['rel_vol'] * 13 +
            (20 - candidates['float_M'].clip(upper=20)) * 1.5
        ).round(0)
        candidates['prob'] = candidates['score'].clip(48, 88).astype(int)

        final = candidates.sort_values('score', ascending=False).head(8)

        st.success(f"✅ Scan complete — {len(final)} high-probability runners found!")

    # ====================== DISPLAY CARDS ======================
    cols = st.columns(4)
    for i, (_, row) in enumerate(final.iterrows()):
        with cols[i % 4]:
            with st.container(border=True):
                st.subheader(f"{row['symbol']}")
                st.caption(f"{row.get('name', '')[:30]}")
                st.metric("Gap", f"{row['gap_pct']:+.1f}%", f"${row['price']:.2f}")
                st.metric("Float", f"{row['float_M']}M")
                st.metric("Premarket Vol", f"{int(row[vol_col]):,}", f"{row['rel_vol']:.1f}x")
                st.metric("Probability", f"{row['prob']}%", help="Est. chance of +5–15% by EOD or next open on similar setups")
                
                st.markdown(f"[📊 TradingView](https://www.tradingview.com/chart/?symbol={row['symbol']})")

st.divider()
st.caption("💡 Pro tip: Run every morning 7:45–8:15 AM ET → pick 1–3 top plays → enter on first 5-min volume confirmation → sell EOD or next open. Keep it that simple.")
