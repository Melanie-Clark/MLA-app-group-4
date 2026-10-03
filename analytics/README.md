## To run the analytics app locally (outside Docker)
 Ensure you have python version 3.9 installed on your machine
1. Create a virtual environment (venv) and activate it
```
cd analytics
python -m venv .venv
source .venv/bin/activate
```

2. Install the requirements `pip install -r requirements.txt`
3. Run the MongoDB service (`docker compose...`)
4. Now you can run the analytics app! `python app.py` 

## To run tests

1. Activate your python venv
2. Run pytest `pytest test`