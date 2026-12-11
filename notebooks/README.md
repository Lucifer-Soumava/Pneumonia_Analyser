# PneumoAI Notebooks

Data analysis, model training, and clinical evaluation notebooks for the PneumoAI chest X-ray classifier.

## Notebooks

| Notebook | Purpose | Status |
|---|---|---|
| [01_eda_and_dataset_analysis.ipynb](01_eda_and_dataset_analysis.ipynb) | Dataset integrity, split/class imbalance, image geometry, pixel intensity/contrast KDEs, mean radiograph difference map, sample galleries, and augmentation preview. | Executed with inline plots |
| [02_model_training_and_tuning.ipynb](02_model_training_and_tuning.ipynb) | Stratified 85/15 train/val split, inverse-frequency `class_weight`, 6-trial hyperparameter search, two-stage `MobileNetV2` training & fine-tuning, learning curves, and validation threshold tuning. | Executed with inline plots (saves to `notebooks/artifacts/`) |
| [03_model_evaluation_and_testing.ipynb](03_model_evaluation_and_testing.ipynb) | Full evaluation of production `chest_xray_model.h5` across `train`, `val`, and `test`, confusion matrices, ROC/PR curves, calibration curve, threshold sweep, error galleries, and smoke tests. | Executed with inline plots |

## Setup & Execution

1. Ensure the Kaggle dataset is downloaded by running from the repository root:
   ```powershell
   python importer.py
   ```
2. Select the `backend/.venv` Python interpreter when opening any notebook in Jupyter or VS Code / Antigravity.
3. Training outputs from `02_model_training_and_tuning.ipynb` are written to `notebooks/artifacts/` so production `../chest_xray_model.h5` is never overwritten unintentionally.
