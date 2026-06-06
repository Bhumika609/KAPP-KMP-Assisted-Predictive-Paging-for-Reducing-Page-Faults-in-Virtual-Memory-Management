from flask import Flask, render_template, request, jsonify
from kapp_core import run_kapp_simulation

app = Flask(__name__, static_folder='static', template_folder='templates')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/run', methods=['POST'])
def run():
    data = request.json or {}
    ref_str = data.get('reference', '1 2 3 4 1 2 3 4')
    base_policy = data.get('base', 'LRU')
    frames = data.get('frames', [3])
    use_kmp = data.get('use_kmp', True)
    kmp_window = data.get('kmp_window', 4)
    action = data.get('action', 'prefetch')

    # Convert inputs
    try:
        ref = [int(x) for x in ref_str.strip().split() if x.strip()!='']
    except Exception as e:
        return jsonify({'error': 'Invalid reference string. Use integers separated by spaces.'}), 400

    # frames may be array or single int
    if isinstance(frames, str):
        try:
            frames_list = [int(x) for x in frames.split(',') if x.strip()!='']
        except:
            frames_list = [int(frames)]
    elif isinstance(frames, list):
        frames_list = frames
    else:
        frames_list = [int(frames)]

    results = run_kapp_simulation(ref, frames_list, base_policy=base_policy, use_kmp=use_kmp, kmp_window=int(kmp_window), action=action)

    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True)
