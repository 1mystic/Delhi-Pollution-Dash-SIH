"""
AQI Forecasting Model Training Script
LSTM-based time-series forecasting for 24-hour AQI prediction

This model uses LSTM layers to predict AQI for the next 24 hours
based on historical patterns from the past 7 days.
"""
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import json
from datetime import datetime


class AQIDataset(Dataset):
    """Time-series dataset for AQI forecasting"""
    
    def __init__(self, data, sequence_length=168, forecast_horizon=24):
        """
        Args:
            data: numpy array of shape (n_samples, n_features)
            sequence_length: number of past hours to use (default: 168 = 7 days)
            forecast_horizon: number of future hours to predict (default: 24 = 1 day)
        """
        self.data = data
        self.sequence_length = sequence_length
        self.forecast_horizon = forecast_horizon
    
    def __len__(self):
        return len(self.data) - self.sequence_length - self.forecast_horizon + 1
    
    def __getitem__(self, idx):
        # Input: past sequence_length hours
        x = self.data[idx:idx + self.sequence_length]
        # Target: next forecast_horizon hours (only AQI, which is column 0)
        y = self.data[idx + self.sequence_length:idx + self.sequence_length + self.forecast_horizon, 0]
        
        return torch.FloatTensor(x), torch.FloatTensor(y)


class LSTM_AQI_Forecaster(nn.Module):
    """
    LSTM model for AQI forecasting
    Architecture: Input -> LSTM(128) -> LSTM(64) -> Dropout -> Dense -> Output
    """
    
    def __init__(self, input_dim=7, hidden_dim1=128, hidden_dim2=64, forecast_horizon=24, dropout=0.2):
        super().__init__()
        
        self.hidden_dim1 = hidden_dim1
        self.hidden_dim2 = hidden_dim2
        
        # Two-layer LSTM
        self.lstm1 = nn.LSTM(input_dim, hidden_dim1, batch_first=True)
        self.lstm2 = nn.LSTM(hidden_dim1, hidden_dim2, batch_first=True)
        
        # Dropout for regularization
        self.dropout = nn.Dropout(dropout)
        
        # Output layer
        self.fc = nn.Linear(hidden_dim2, forecast_horizon)
    
    def forward(self, x):
        # x shape: (batch, seq_len, input_dim)
        
        # First LSTM layer
        lstm1_out, _ = self.lstm1(x)
        
        # Second LSTM layer
        lstm2_out, _ = self.lstm2(lstm1_out)
        
        # Take the last hidden state
        last_hidden = lstm2_out[:, -1, :]
        
        # Dropout
        dropped = self.dropout(last_hidden)
        
        # Output layer
        output = self.fc(dropped)
        
        return output


def load_and_preprocess_data(data_file):
    """Load and preprocess training data"""
    print(f"📊 Loading data from {data_file}...")
    
    df = pd.read_csv(data_file)
    print(f"  - Total records: {len(df)}")
    print(f"  - Columns: {', '.join(df.columns)}")
    
    # Convert timestamp to datetime
    if 'hour' in df.columns:
        df['timestamp'] = pd.to_datetime(df['hour'])
    else:
        df['timestamp'] = pd.to_datetime(df['timestamp'])
    
    # Sort by location and timestamp
    df = df.sort_values(['location_id', 'timestamp'])
    
    # Select features for training
    # Features: aqi, pm25, pm10, no2, so2, co, o3
    feature_cols = ['aqi', 'pm25', 'pm10', 'no2', 'so2', 'co', 'o3']
    
    # Handle missing values
    df[feature_cols] = df[feature_cols].fillna(method='ffill').fillna(method='bfill').fillna(0)
    
    print(f"\n📈 Data statistics:")
    print(df[feature_cols].describe())
    
    # For simplicity, use data from the first location
    # In production, you would train separate models for each location
    first_location = df['location_id'].iloc[0]
    location_df = df[df['location_id'] == first_location].copy()
    
    print(f"\n📍 Using location: {location_df['location_name'].iloc[0]}")
    print(f"  - Records: {len(location_df)}")
    print(f"  - Date range: {location_df['timestamp'].min()} to {location_df['timestamp'].max()}")
    
    # Extract features
    data = location_df[feature_cols].values
    
    return data, feature_cols, location_df


def train_model():
    """Training loop"""
    print("🚀 Starting LSTM AQI Forecasting Model Training...")
    print("=" * 70)
    
    # Hyperparameters
    SEQUENCE_LENGTH = 168  # 7 days of hourly data
    FORECAST_HORIZON = 24  # Predict next 24 hours
    BATCH_SIZE = 32
    EPOCHS = 100
    LEARNING_RATE = 0.001
    HIDDEN_DIM1 = 128
    HIDDEN_DIM2 = 64
    DROPOUT = 0.2
    
    # Load data
    data_dir = Path(__file__).parent.parent / 'data'
    
    # Try to load real data first
    real_data_files = list(data_dir.glob('training_data_hourly_*.csv'))
    if not real_data_files:
        # Try synthetic data
        real_data_files = list(data_dir.glob('training_data_synthetic.csv'))
    
    if not real_data_files:
        print("❌ No training data found!")
        print("📝 Please run: python train/collect_training_data.py")
        return
    
    data_file = real_data_files[0]
    data, feature_cols, location_df = load_and_preprocess_data(data_file)
    
    # Normalize data
    print("\n⚙️ Normalizing data...")
    scaler = StandardScaler()
    data_normalized = scaler.fit_transform(data)
    
    # Create dataset
    print(f"\n🔨 Creating sequences (lookback={SEQUENCE_LENGTH}h, forecast={FORECAST_HORIZON}h)...")
    dataset = AQIDataset(data_normalized, SEQUENCE_LENGTH, FORECAST_HORIZON)
    
    # Split into train/val/test (70/15/15)
    total_size = len(dataset)
    train_size = int(0.70 * total_size)
    val_size = int(0.15 * total_size)
    test_size = total_size - train_size - val_size
    
    train_dataset, val_dataset, test_dataset = torch.utils.data.random_split(
        dataset, [train_size, val_size, test_size]
    )
    
    print(f"  - Train samples: {train_size}")
    print(f"  - Validation samples: {val_size}")
    print(f"  - Test samples: {test_size}")
    
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE)
    test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE)
    
    # Initialize model
    input_dim = len(feature_cols)
    model = LSTM_AQI_Forecaster(
        input_dim=input_dim,
        hidden_dim1=HIDDEN_DIM1,
        hidden_dim2=HIDDEN_DIM2,
        forecast_horizon=FORECAST_HORIZON,
        dropout=DROPOUT
    )
    
    optimizer = torch.optim.Adam(model.parameters(), lr=LEARNING_RATE)
    criterion = nn.MSELoss()
    
    print(f"\n🏗️ Model architecture:")
    print(f"  - Input features: {input_dim}")
    print(f"  - LSTM layers: {HIDDEN_DIM1} -> {HIDDEN_DIM2}")
    print(f"  - Dropout: {DROPOUT}")
    print(f"  - Output: {FORECAST_HORIZON} hours")
    print(f"  - Total parameters: {sum(p.numel() for p in model.parameters())}")
    
    # Training loop
    print(f"\n🏋️ Training for {EPOCHS} epochs...")
    print("=" * 70)
    
    best_val_loss = float('inf')
    patience = 15
    patience_counter = 0
    
    for epoch in range(EPOCHS):
        # Training
        model.train()
        train_loss = 0
        
        for batch_x, batch_y in train_loader:
            optimizer.zero_grad()
            
            # Forward pass
            predictions = model(batch_x)
            loss = criterion(predictions, batch_y)
            
            # Backward pass
            loss.backward()
            optimizer.step()
            
            train_loss += loss.item()
        
        avg_train_loss = train_loss / len(train_loader)
        
        # Validation
        model.eval()
        val_loss = 0
        with torch.no_grad():
            for batch_x, batch_y in val_loader:
                predictions = model(batch_x)
                loss = criterion(predictions, batch_y)
                val_loss += loss.item()
        
        avg_val_loss = val_loss / len(val_loader)
        
        # Print progress
        if (epoch + 1) % 10 == 0 or epoch == 0:
            print(f"Epoch {epoch+1:3d}/{EPOCHS} | Train Loss: {avg_train_loss:.4f} | Val Loss: {avg_val_loss:.4f}")
        
        # Early stopping
        if avg_val_loss < best_val_loss:
            best_val_loss = avg_val_loss
            patience_counter = 0
            # Save best model
            best_model_state = model.state_dict()
        else:
            patience_counter += 1
            if patience_counter >= patience:
                print(f"\n⏸️ Early stopping at epoch {epoch+1} (patience={patience})")
                break
    
    # Load best model
    model.load_state_dict(best_model_state)
    
    # Final evaluation on test set
    print("\n📊 Evaluating on test set...")
    model.eval()
    all_predictions = []
    all_targets = []
    
    with torch.no_grad():
        for batch_x, batch_y in test_loader:
            predictions = model(batch_x)
            all_predictions.append(predictions.numpy())
            all_targets.append(batch_y.numpy())
    
    all_predictions = np.concatenate(all_predictions, axis=0)
    all_targets = np.concatenate(all_targets, axis=0)
    
    # Denormalize predictions (only for AQI column which is index 0)
    aqi_mean = scaler.mean_[0]
    aqi_std = scaler.scale_[0]
    
    predictions_denorm = all_predictions * aqi_std + aqi_mean
    targets_denorm = all_targets * aqi_std + aqi_mean
    
    # Calculate metrics
    mae = mean_absolute_error(targets_denorm.flatten(), predictions_denorm.flatten())
    rmse = np.sqrt(mean_squared_error(targets_denorm.flatten(), predictions_denorm.flatten()))
    r2 = r2_score(targets_denorm.flatten(), predictions_denorm.flatten())
    
    print("\n" + "=" * 70)
    print("📈 FINAL TEST RESULTS:")
    print("=" * 70)
    print(f"  Mean Absolute Error (MAE):  {mae:.2f} AQI points")
    print(f"  Root Mean Squared Error:     {rmse:.2f} AQI points")
    print(f"  R² Score:                    {r2:.4f}")
    print("=" * 70)
    
    # Save model
    print("\n💾 Saving model...")
    models_dir = Path(__file__).parent.parent / 'models'
    models_dir.mkdir(exist_ok=True)
    
    model_path = models_dir / 'lstm_aqi_forecaster.pth'
    scaler_path = models_dir / 'scaler.pth'
    metadata_path = models_dir / 'model_metadata.json'
    
    # Save model weights
    torch.save(model.state_dict(), model_path)
    print(f"  ✅ Model saved to: {model_path}")
    
    # Save scaler
    torch.save({
        'mean': scaler.mean_,
        'scale': scaler.scale_,
        'feature_cols': feature_cols
    }, scaler_path)
    print(f"  ✅ Scaler saved to: {scaler_path}")
    
    # Save metadata
    metadata = {
        'model_type': 'LSTM_AQI_Forecaster',
        'sequence_length': SEQUENCE_LENGTH,
        'forecast_horizon': FORECAST_HORIZON,
        'input_dim': input_dim,
        'hidden_dim1': HIDDEN_DIM1,
        'hidden_dim2': HIDDEN_DIM2,
        'dropout': DROPOUT,
        'feature_columns': feature_cols,
        'train_date': datetime.now().isoformat(),
        'test_metrics': {
            'mae': float(mae),
            'rmse': float(rmse),
            'r2': float(r2)
        },
        'training_config': {
            'epochs': EPOCHS,
            'batch_size': BATCH_SIZE,
            'learning_rate': LEARNING_RATE,
            'best_val_loss': float(best_val_loss)
        }
    }
    
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    print(f"  ✅ Metadata saved to: {metadata_path}")
    
    print("\n✅ Training completed successfully!")
    print("\n📖 Next steps:")
    print("  1. python serve/model_server.py  # Start ML service on port 8001")
    print("  2. Test predictions via API")


if __name__ == "__main__":
    train_model()
