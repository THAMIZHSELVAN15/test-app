from flask import Flask, request, jsonify
from flask_pymongo import PyMongo
from flask_cors import CORS
from bson.objectid import ObjectId
import jwt
import datetime
from werkzeug.security import generate_password_hash, check_password_hash
import docx

app = Flask(__name__)
app.config["MONGO_URI"] = "mongodb://localhost:27017/mcq_app"
app.config["SECRET_KEY"] = "your_secret_key"  # Change this in production
mongo = PyMongo(app)
CORS(app)

# Collections
users_collection = mongo.db.users
tests_collection = mongo.db.tests
results_collection = mongo.db.results

# --- Authentication ---
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    hashed_password = generate_password_hash(data['password'], method='pbkdf2:sha256')
    
    # Check if user is admin or student
    role = data.get('role', 'student') # Default role is student

    new_user = {
        'email': data['email'],
        'password': hashed_password,
        'department': data.get('department'),
        'class_section': data.get('class_section'),
        'roll_number': data.get('roll_number'),
        'role': role
    }
    
    user_id = users_collection.insert_one(new_user).inserted_id
    
    return jsonify({'message': 'New user created!', 'user_id': str(user_id)}), 201

@app.route('/api/login', methods=['POST'])
def login():
    auth = request.get_json()

    if not auth or not auth.get('email') or not auth.get('password'):
        return jsonify({'message': 'Could not verify'}), 401

    user = users_collection.find_one({'email': auth['email']})

    if not user:
        return jsonify({'message': 'User not found'}), 401

    if check_password_hash(user['password'], auth['password']):
        token = jwt.encode({
            'user_id': str(user['_id']),
            'role': user.get('role', 'student'),
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        
        return jsonify({'token': token, 'role': user.get('role', 'student'), 'user_id': str(user['_id'])})

    return jsonify({'message': 'Could not verify'}), 401
    
# --- Test Management (Admin) ---
@app.route('/api/tests', methods=['POST'])
def create_test():
    data = request.get_json()
    
    new_test = {
        'title': data['title'],
        'questions': data['questions'],
        'assigned_to_class': data['assigned_to_class'],
        'created_at': datetime.datetime.utcnow()
    }
    
    test_id = tests_collection.insert_one(new_test).inserted_id
    return jsonify({'message': 'Test created successfully!', 'test_id': str(test_id)}), 201

@app.route('/api/upload_word', methods=['POST'])
def upload_word():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    if file and file.filename.endswith('.docx'):
        doc = docx.Document(file)
        questions = []
        # Simple parsing logic: assumes Q, options, and Answer: format
        # This needs to be made more robust for real-world use
        q_text = ""
        options = []
        answer = ""
        
        for para in doc.paragraphs:
            line = para.text.strip()
            if line.startswith("Q"):
                if q_text: # save previous question
                    questions.append({"question": q_text, "options": options, "answer": answer})
                    options = []
                q_text = line
            elif line.startswith(("A)", "B)", "C)", "D)")):
                options.append(line)
            elif line.startswith("Answer:"):
                answer = line.replace("Answer:", "").strip()
        
        # Add the last question
        if q_text:
            questions.append({"question": q_text, "options": options, "answer": answer})
            
        return jsonify(questions), 200

    return jsonify({'error': 'Invalid file type'}), 400


# --- Student Test Interaction ---
@app.route('/api/student/tests', methods=['GET'])
def get_student_tests():
    # In a real app, you would get the student's class from their token/profile
    # For simplicity, we'll fetch all tests for now.
    all_tests = []
    for test in tests_collection.find():
        all_tests.append({
            '_id': str(test['_id']),
            'title': test['title'],
            'assigned_to_class': test['assigned_to_class']
        })
    return jsonify(all_tests), 200

@app.route('/api/tests/<test_id>', methods=['GET'])
def get_test(test_id):
    test = tests_collection.find_one({'_id': ObjectId(test_id)})
    if test:
        # Don't send answers to the client
        questions_for_student = []
        for q in test['questions']:
            questions_for_student.append({
                'question': q['question'],
                'options': q['options']
            })
        
        return jsonify({
            '_id': str(test['_id']),
            'title': test['title'],
            'questions': questions_for_student
        })
    return jsonify({'message': 'Test not found'}), 404

@app.route('/api/submit/<test_id>', methods=['POST'])
def submit_test(test_id):
    data = request.get_json()
    student_id = data['student_id']
    answers = data['answers'] # This should be a dictionary of {question_index: selected_option}

    test = tests_collection.find_one({'_id': ObjectId(test_id)})
    if not test:
        return jsonify({'message': 'Test not found'}), 404

    score = 0
    correct_answers = 0
    wrong_answers = 0
    results_detail = []

    for i, question_data in enumerate(test['questions']):
        correct_answer = question_data['answer']
        student_answer = answers.get(str(i))
        
        is_correct = correct_answer == student_answer
        if is_correct:
            score += 1
            correct_answers += 1
        else:
            wrong_answers += 1
            
        results_detail.append({
            'question': question_data['question'],
            'your_answer': student_answer,
            'correct_answer': correct_answer,
            'is_correct': is_correct
        })

    result = {
        'student_id': student_id,
        'test_id': test_id,
        'score': score,
        'total_questions': len(test['questions']),
        'correct_answers': correct_answers,
        'wrong_answers': wrong_answers,
        'details': results_detail,
        'submitted_at': datetime.datetime.utcnow()
    }

    result_id = results_collection.insert_one(result).inserted_id
    return jsonify({'message': 'Submission successful!', 'result_id': str(result_id)}), 201
    
# --- Results Viewing ---
@app.route('/api/results/<result_id>', methods=['GET'])
def get_result(result_id):
    result = results_collection.find_one({'_id': ObjectId(result_id)})
    if result:
        result['_id'] = str(result['_id'])
        return jsonify(result)
    return jsonify({'message': 'Result not found'}), 404

@app.route('/api/student/results/<student_id>', methods=['GET'])
def get_student_results(student_id):
    student_results = []
    for result in results_collection.find({'student_id': student_id}):
        result['_id'] = str(result['_id'])
        test = tests_collection.find_one({'_id': ObjectId(result['test_id'])})
        student_results.append({
            'result_id': str(result['_id']),
            'test_title': test['title'] if test else 'Unknown Test',
            'score': result['score'],
            'total_questions': result['total_questions'],
            'submitted_at': result['submitted_at']
        })
    return jsonify(student_results), 200

@app.route('/api/admin/submissions/<test_id>', methods=['GET'])
def get_submissions_for_test(test_id):
    submissions = []
    for result in results_collection.find({'test_id': test_id}):
        student = users_collection.find_one({'_id': ObjectId(result['student_id'])})
        submissions.append({
            'result_id': str(result['_id']),
            'student_email': student['email'] if student else 'Unknown',
            'score': result['score'],
            'total': result['total_questions']
        })
    return jsonify(submissions), 200


if __name__ == '__main__':
    app.run(debug=True, port=5001)
