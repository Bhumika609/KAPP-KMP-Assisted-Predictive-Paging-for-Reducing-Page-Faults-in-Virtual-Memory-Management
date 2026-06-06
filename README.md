# 🧠 KAPP: KMP-Assisted Predictive Paging System

## Overview

Virtual memory management is a critical component of modern operating systems.

Traditional page replacement algorithms such as:

- FIFO (First In First Out)
- LRU (Least Recently Used)

make replacement decisions based only on current memory state.

This project introduces:

### KAPP (KMP-Assisted Predictive Paging)

which uses pattern matching to predict future page accesses and proactively optimize page replacement decisions.

The system combines:

- KMP Pattern Matching
- LRU Replacement
- FIFO Replacement
- Page Prefetching
- Page Protection
- Interactive Visualization

to reduce page faults and improve memory efficiency.

---

## Objectives

- Predict future page references.
- Reduce page faults.
- Improve cache utilization.
- Compare traditional and predictive paging.
- Visualize memory state transitions.
- Demonstrate pattern-based optimization in operating systems.

---

## Key Features

### Traditional Paging Support

Supports:

- LRU (Least Recently Used)
- FIFO (First In First Out)

page replacement algorithms.

### KMP-Based Prediction

Uses the Knuth-Morris-Pratt algorithm to:

- Detect repeating patterns
- Predict future page references
- Improve replacement decisions

### Predictive Prefetching

Loads predicted pages before they are requested.

### Page Protection

Temporarily protects predicted pages from eviction.

### Interactive Dashboard

Users can:

- Enter reference strings
- Select frame sizes
- Choose paging policy
- Enable or disable KMP prediction
- Compare results visually

### Animation System

Displays page frame changes over time.

### Comparison Graphs

Compare:

- Traditional paging
- Predictive paging

using graphical visualizations.

---

## System Architecture

Reference String
       |
       V
Page Reference History
       |
       V
KMP Pattern Analysis
       |
       V
Future Page Prediction
       |
       +------> Prefetch Mode
       |
       +------> Protect Mode
       |
       V
Page Replacement Policy
       |
       +------> FIFO
       |
       +------> LRU
       |
       V
Memory Frames
       |
       V
Page Fault Analysis

---

## Technologies Used

### Backend

- Python
- Flask

### Algorithms

- KMP Pattern Matching
- LRU Paging
- FIFO Paging

### Frontend

- HTML
- CSS
- JavaScript

### Visualization

- Chart.js

---

## Paging Algorithms

### FIFO

Removes the oldest page currently in memory.

### LRU

Removes the least recently used page.

### KAPP Prediction

Uses KMP to identify recurring page sequences and predict the next likely page reference.

Predicted pages can be:

- Prefetched into memory
- Protected from eviction

---

## KMP Prediction Workflow

1. Monitor page reference history.
2. Extract recent page pattern.
3. Search previous occurrences using KMP.
4. Predict the next page following the pattern.
5. Apply prefetch or protection strategy.
6. Execute page replacement.

---

## Project Structure

```text
├── app.py
├── kapp_core.py
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
├── README.md
└── requirements.txt
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/KAPP-Predictive-Paging-System.git
```

### Move into Project Folder

```bash
cd KAPP-Predictive-Paging-System
```

### Install Dependencies

```bash
pip install flask
```

---

## Running the Application

```bash
python app.py
```

Open:

```text
http://127.0.0.1:5000
```

---

## Dashboard Features

### Simulation

Run page replacement simulations using custom reference strings.

### KMP Prediction Toggle

Enable or disable predictive paging.

### Policy Selection

Choose between:

- FIFO
- LRU

### Graph Visualization

Compare:

- Traditional Page Faults
- KAPP Page Faults

for multiple frame sizes.

### Memory Animation

Visualize page frame evolution step-by-step.

---

## Example Input

Reference String:

```text
1 2 3 4 1 2 3 4 1 2 3 4
```

Frames:

```text
3
```

Policy:

```text
LRU
```

Prediction:

```text
Enabled
```

Action:

```text
Prefetch
```

---

## Performance Metrics

### Page Faults

Total number of page faults generated.

### Fault Reduction

Improvement achieved using KMP prediction.

### Memory Utilization

Effectiveness of frame allocation.

### Prediction Accuracy

Correctness of future page predictions.

---

## Applications

### Operating System Research

Study predictive memory management techniques.

### Educational Tools

Visualize page replacement algorithms.

### Cache Optimization

Explore predictive caching strategies.

### Pattern-Based Computing

Apply string matching techniques to systems problems.

### Algorithm Analysis

Compare traditional and intelligent paging approaches.

---

## Results

The KAPP system demonstrates:

✔ Reduced page faults

✔ Improved memory utilization

✔ Better performance than traditional paging

✔ Successful prediction of recurring page patterns

✔ Interactive visualization of memory operations

---

## Future Enhancements

- Machine Learning-Based Prediction
- Adaptive Frame Allocation
- Multi-Level Cache Simulation
- Belady's Optimal Comparison
- Real-Time OS Memory Traces
- Reinforcement Learning Page Replacement

---

## Authors

Developed as an Operating Systems and Algorithms project exploring predictive virtual memory management using KMP pattern matching.

---

## License

MIT License
