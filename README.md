# Blood-donation-systems
A Blood Donation Management System using Python, Flask, SQLite and KNN algorithm to help identify suitable blood donors during emergencies.
# 🩸 Blood Donation Management System Using KNN Algorithm

## 📌 Project Overview

The **Blood Donation Management System Using K-Nearest Neighbors (KNN) Algorithm** is a web-based application designed to help patients and hospitals identify suitable blood donors during emergency situations.

The system uses the KNN machine learning algorithm to identify potential donors based on blood group, location, and donor availability. It aims to simplify the donor search process and improve access to blood donors during critical situations.

## 🎯 Objectives

- To connect blood donors with patients in need of blood.
- To identify suitable donors based on blood group and location.
- To reduce the time required to search for blood donors.
- To maintain donor information and availability records.
- To support emergency blood donation requests.

## ✨ Key Features

- **Donor Registration:** Allows donors to register with their personal details, blood group, and location.
- **Donor Login:** Provides secure access to registered donors.
- **Blood Group Search:** Helps patients find donors with the required blood group.
- **Location-Based Search:** Identifies potential donors based on their location.
- **KNN-Based Donor Detection:** Uses the K-Nearest Neighbors algorithm to identify suitable donor matches.
- **Donor Availability:** Maintains information about donor availability.
- **Emergency Blood Requests:** Allows patients to submit urgent blood requirements.
- **Admin Dashboard:** Supports donor management and monitoring.

## 🤖 Machine Learning Algorithm

### K-Nearest Neighbors (KNN)

KNN is a supervised machine learning algorithm used for classification and prediction.

In this project, KNN helps identify potential blood donors by considering relevant donor information such as:

- Blood group
- Location
- Donor availability

The algorithm calculates distances between donor records and identifies the nearest matching records based on the selected features.

### Working Process

1. Collect donor registration data.
2. Preprocess the donor information.
3. Convert categorical values into numerical values.
4. Apply the KNN algorithm.
5. Calculate distances between donor records.
6. Identify suitable donor matches.
7. Display the matching donor information.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework |
| HTML | Frontend structure |
| CSS | Website styling |
| JavaScript | Frontend interactions |
| SQLite | Database management |
| Scikit-learn | KNN machine learning algorithm |
| Pandas | Data processing |
| Git & GitHub | Version control |

## 🏗️ System Architecture

```text
       Donor / Patient
              |
              v
       Web Application
              |
              v
       User Registration
              |
              v
       Donor Information
              |
              v
       Data Preprocessing
              |
              v
       KNN Algorithm
              |
              v
       Donor Matching
              |
              v
     Suitable Donor Results
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/BOGIREDDYPUJITHA/blood-donation-systems.git
```

### 2. Navigate to the Project Folder

```bash
cd blood-donation-systems
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate the Virtual Environment

Windows:

```bash
venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install flask pandas scikit-learn
```

If you have a `requirements.txt` file, use:

```bash
pip install -r requirements.txt
```

### 6. Run the Application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

## 📂 Project Structure

```text
Blood-Donation-Systems/
│
├── static/
│   ├── css/
│   ├── js/
│
├── templates/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   └── dashboard.html
│
├── app.py
├── database.py
├── requirements.txt
├── README.md
└── .gitignore
```

*Note: Update the folder structure above to match your actual project files.*

## 🚀 Future Enhancements

- Integration with Google Maps for accurate donor location tracking.
- SMS and email notifications for emergency blood requests.
- Real-time donor availability updates.
- Advanced donor recommendation system.
- Mobile application integration.
- Hospital and blood bank integration.

## 🔐 Safety Note

The application provides potential donor matches based on the available information. Final donor eligibility, blood compatibility, and transfusion decisions must always be verified by qualified medical professionals.

## 👩‍💻 Developer

**Bogireddy Pujitha**

B.Tech – Artificial Intelligence and Data Science

Dhanalakshmi Srinivasan University

GitHub: https://github.com/BOGIREDDYPUJITHA

---

⭐ If you find this project useful, consider giving this repository a star!
