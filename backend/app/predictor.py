"""Model loading and image preprocessing for the analysis endpoint."""

from __future__ import annotations

import io
import json
import os
import shutil
import tempfile
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, UnidentifiedImageError

os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "0")

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = PROJECT_ROOT / "chest_xray_model.h5"
_UNSUPPORTED_MODEL_CONFIG_FIELDS = (
    "input_axes",
    "output_axes",
    "renorm",
    "renorm_clipping",
    "renorm_momentum",
    "quantization_config",
)


class ModelUnavailableError(RuntimeError):
    """Raised when the trained model cannot be used by the API."""


def _strip_unsupported_model_config(value: object) -> bool:
    """Remove newer Keras config fields not understood by the installed version."""
    changed = False
    if isinstance(value, dict):
        if value.get("renorm") is True:
            raise ModelUnavailableError("The model requires unsupported batch normalization renorm.")
        if value.get("quantization_config") is not None:
            raise ModelUnavailableError("The model requires unsupported quantization settings.")
        for field in _UNSUPPORTED_MODEL_CONFIG_FIELDS:
            if field in value:
                del value[field]
                changed = True
        for child in value.values():
            changed = _strip_unsupported_model_config(child) or changed
    elif isinstance(value, list):
        for child in value:
            changed = _strip_unsupported_model_config(child) or changed
    return changed


@lru_cache(maxsize=1)
def _load_model():
    """Load TensorFlow once, only when the first request needs it."""
    if not MODEL_PATH.is_file():
        raise ModelUnavailableError(f"Model file was not found at {MODEL_PATH}.")

    try:
        import tensorflow as tf
        import h5py

        with h5py.File(MODEL_PATH, "r") as model_file:
            config = json.loads(model_file.attrs["model_config"])

        if _strip_unsupported_model_config(config):
            with tempfile.TemporaryDirectory() as temporary_directory:
                compatible_model_path = Path(temporary_directory) / MODEL_PATH.name
                shutil.copyfile(MODEL_PATH, compatible_model_path)
                with h5py.File(compatible_model_path, "r+") as model_file:
                    model_file.attrs["model_config"] = json.dumps(config)
                return tf.keras.models.load_model(compatible_model_path, compile=False)

        return tf.keras.models.load_model(MODEL_PATH, compile=False)
    except ModelUnavailableError:
        raise
    except Exception as error:  # TensorFlow errors differ by platform/version.
        raise ModelUnavailableError("The analysis model could not be loaded.") from error


def predict_xray(image_bytes: bytes) -> dict[str, float | str]:
    """Return a diagnosis and confidence from raw image upload bytes."""
    try:
        with Image.open(io.BytesIO(image_bytes)) as uploaded_image:
            image = uploaded_image.convert("RGB").resize((224, 224))
    except UnidentifiedImageError as error:
        raise ValueError("The upload is not a readable image.") from error

    image_array = np.expand_dims(np.asarray(image, dtype=np.float32) / 255.0, axis=0)
    pneumonia_score = float(_load_model().predict(image_array, verbose=0)[0][0])

    has_pneumonia = pneumonia_score > 0.5
    confidence = pneumonia_score if has_pneumonia else 1 - pneumonia_score
    return {
        "diagnosis": "Pneumonia positive" if has_pneumonia else "Pneumonia negative",
        "confidence": round(confidence * 100, 2),
        "class": "pneumonia" if has_pneumonia else "normal",
    }
