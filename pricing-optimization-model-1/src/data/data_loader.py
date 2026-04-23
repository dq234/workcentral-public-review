def load_data(file_path):
    import pandas as pd

    # Load the data from the specified CSV file
    data = pd.read_csv(file_path)

    # Perform any necessary preprocessing steps
    # For example, handling missing values or data type conversions
    data.dropna(inplace=True)

    return data