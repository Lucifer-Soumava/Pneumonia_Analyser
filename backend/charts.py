import streamlit as st
from PIL import Image
import plotly.graph_objects as go

from tester import run_prediction

st.title("🩺 Pneumonia Analyzer")

uploaded_file = st.file_uploader(
    "Upload Chest X-Ray",
    type=["jpg","jpeg","png"]
)

if uploaded_file:

    image = Image.open(uploaded_file)

    st.image(image, use_container_width=True)

    diagnosis, confidence = run_prediction(uploaded_file)

    if "Detected" in diagnosis:
        st.error(diagnosis)
    else:
        st.success(diagnosis)

    st.progress(float(confidence)/100)

    fig = go.Figure(go.Indicator(
        mode="gauge+number",
        value=confidence,
        number={"suffix":"%"},
        title={"text":"Confidence"},
        gauge={"axis":{"range":[0,100]}}
    ))

    st.plotly_chart(fig, use_container_width=True)