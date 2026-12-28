from flask import Flask, render_template, request
import mysql.connector

# Replace with your actual database credentials
# IMPORTANT: The default XAMPP root user has no password. Leave 'password' as an empty string.
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'Yogesh@2006',
    'database': 'waste'
}

app = Flask(__name__)

# This is a function that will be executed when you visit the homepage ('/')
@app.route('/')
def index():
    # Renders the index.html file, which is your main page with the search bar
    return render_template('index.html')

# This is the function that will handle the search query when you click the 'Search' button
@app.route('/search')
def search():
    # Get the value from the search bar, which is passed as a 'query' parameter in the URL
    user_query = request.args.get('query')
    results = []

    if not user_query:
        # If the user clicks search without typing anything, return an empty list
        return render_template('results.html', query=user_query, results=results)

    try:
        # Establish a connection to your MySQL database using the credentials
        conn = mysql.connector.connect(**DB_CONFIG)
        # Create a cursor object to execute SQL queries. The dictionary=True makes results easier to work with.
        cursor = conn.cursor(dictionary=True)

        # SQL query to find items that match the user's search query (case-insensitive)
        # LIKE %s is a placeholder to prevent SQL injection attacks.
        sql = "SELECT * FROM Waste_Item WHERE itemName LIKE %s"
        search_pattern = f"%{user_query}%"
        
        # Execute the query with the search pattern as a parameter
        cursor.execute(sql, (search_pattern,))
        
        # Fetch all the rows that match the query
        results = cursor.fetchall()

    except mysql.connector.Error as err:
        # Print a helpful error message if the connection or query fails
        print(f"Error: {err}")
        return "Database error occurred.", 500  # Return an HTTP 500 status code

    finally:
        # Close the cursor and connection to free up resources
        if 'cursor' in locals() and cursor:
            cursor.close()
        if 'conn' in locals() and conn.is_connected():
            conn.close()

    # Render the results.html page and pass the search query and results to it
    return render_template('results.html', query=user_query, results=results)

# This is the main entry point to run your Flask application
if __name__ == '__main__':
    # The debug=True option automatically reloads the server on code changes
    # and provides helpful error messages.
    app.run(debug=True)
