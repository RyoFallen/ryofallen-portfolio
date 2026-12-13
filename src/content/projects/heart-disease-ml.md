---
order: 3
name: Heart Disease Prediction
year: "2026"
labelVessel: ML study
status: live
summary: End-to-end classification pipeline on the UCI Cleveland dataset, comparing four models with recall prioritised over raw accuracy.
points:
  - Benchmarked logistic regression, random forest, k-NN and decision tree
  - Prioritised recall to reduce clinically costly false negatives
  - Documented with ROC curves, confusion matrices and feature importance
metrics:
  - value: "0.95"
    label: "ROC-AUC"
  - value: "303 / 13"
    label: "patients / clinical features"
  - value: "4"
    label: "models compared"
tags: [Python, scikit-learn, pandas, NumPy, Matplotlib]
repo: https://github.com/RyoFallen/heart-disease-ml
---

## The problem

Predict the presence of heart disease from clinical measurements. In this setting a missed case costs far more than a false alarm, so accuracy alone is the wrong yardstick.

## Approach

I built an end-to-end pipeline on the UCI Cleveland dataset (303 patients, 13 clinical features) and compared logistic regression, random forest, k-NN and decision tree models on accuracy, recall and ROC-AUC.

## Results

The best result reached 0.95 ROC-AUC. I prioritised recall over raw accuracy to reduce false negatives, and documented the outcome with ROC curves, confusion matrices and feature importance.

## Stack

Python, scikit-learn, pandas, NumPy, Matplotlib.
