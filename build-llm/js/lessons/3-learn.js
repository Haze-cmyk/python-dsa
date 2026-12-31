lesson({ id: "gradient", stage: 2, title: "Gradient descent",
  about: "Finding better numbers by checking which way is downhill.", mins: 25, viz: "descent",
  body: `A neural network is a formula with a lot of numbers in it that you're allowed to change. These numbers are the *parameters* or weights. Training means changing them until the loss is small.

Start with one parameter. Imagine you're standing on a hill in thick fog and want to get down. You can't see the valley, but you can feel which way the ground slopes under your feet, so you take a step downhill and check again.

The slope of the loss at your position is called the *gradient*. If it's positive, the loss goes up when the parameter goes up, so you have to make the parameter smaller. If it's negative, you make it bigger. Both cases fit in one line, ~w = w - lr * slope~.

~lr~ is the *learning rate* and sets the size of the step. If it's too small, training takes forever. If it's too big, you jump over the valley and can end up higher than before. Change ~lr~ in the first example to 0.01 and then to 1.1 to see both.

You can measure a slope by moving the parameter a tiny bit and looking at how much the loss changes. That's fine for one parameter, but a model with a billion of them would have to run a billion times for one step. The next lesson shows how to get all slopes at once.`,
  code: [
    { t: "Walk down to the lowest point", c: String.raw`def loss(w):
    return (w - 3) ** 2 + 1          # lowest at w = 3

def slope(w):
    h = 0.0001
    return (loss(w + h) - loss(w - h)) / (2 * h)

w = 0.0
lr = 0.2
for step in range(12):
    w = w - lr * slope(w)
    print(f"step {step + 1:2}  w = {w:.3f}  loss = {loss(w):.4f}")` },
    { t: "Two parameters: fit a line", c: String.raw`xs = [1, 2, 3, 4]
ys = [3, 5, 7, 9]                    # really y = 2x + 1

w, b = 0.0, 0.0
history = []
for step in range(400):
    dw = db = loss = 0
    for x, y in zip(xs, ys):
        error = w * x + b - y
        loss += error ** 2 / 4
        dw += 2 * error * x / 4      # slope of the loss for w
        db += 2 * error / 4          # slope of the loss for b
    w -= 0.05 * dw
    b -= 0.05 * db
    history.append(loss)

print(f"w = {w:.2f}, b = {b:.2f}")
plot(history[:60], labels=["loss"])` , slow: 1 },
  ],
  traps: ["Subtract the slope. If you add it, you walk uphill.", "Work out all slopes first and then change all parameters. If you change ~w~ before you've worked out the slope for ~b~, the second one belongs to a different place."],
  quiz: [
    { q: "The slope at your position is -4. What should you do with the parameter?", o: ["Make it bigger", "Make it smaller", "Leave it"], a: 0, w: "A negative slope means the loss falls when the parameter grows. ~w - lr * (-4)~ is bigger than ~w~." },
    { q: "The loss goes 5, 9, 20, 61. What is the likely reason?", o: ["The learning rate is too small", "The learning rate is too big", "The model is finished"], a: 1, w: "Each step jumps over the valley and lands higher on the other side." }],
  ex: { p: "Write ~minimise(f, x, lr, steps)~. ~f~ is a function of one number. Take ~steps~ steps downhill from ~x~, measuring the slope as in the first example, and return the final ~x~.",
    starter: String.raw`def minimise(f, x, lr, steps):
    return x`,
    hint: "The slope is ~(f(x + h) - f(x - h)) / (2 * h)~ with ~h = 0.0001~.",
    tests: [["minimise(lambda x: (x - 5) ** 2, 0.0, 0.1, 200)", "5.0"], ["minimise(lambda x: x * x, 1.0, 0.25, 1)", "0.5"], ["minimise(lambda x: (x + 2) ** 4, 0.0, 0.01, 0)", "0.0"]],
    sol: String.raw`def minimise(f, x, lr, steps):
    h = 0.0001
    for _ in range(steps):
        slope = (f(x + h) - f(x - h)) / (2 * h)
        x -= lr * slope
    return x` },
  do: [
    { id: "many-slopes", t: "A slope for every parameter", d: "Medium", p: "Write ~gradient(f, ws)~. ~f~ takes a list of numbers. Return a list with the slope for each of them, measured one at a time while the others stay where they are.",
      starter: "def gradient(f, ws):\n    return [0.0] * len(ws)", hint: "For each position ~i~, make two copies of ~ws~, one with ~h~ added at ~i~ and one with it subtracted.",
      tests: [["gradient(lambda w: w[0] ** 2 + 3 * w[1], [2.0, 5.0])", "[4.0, 3.0]"], ["gradient(lambda w: w[0] * w[1] * w[2], [1.0, 2.0, 3.0])", "[6.0, 3.0, 2.0]"]],
      sol: "def gradient(f, ws):\n    h = 0.0001\n    out = []\n    for i in range(len(ws)):\n        up, down = ws[:], ws[:]\n        up[i] += h\n        down[i] -= h\n        out.append((f(up) - f(down)) / (2 * h))\n    return out" },
    { id: "line-step", t: "One step for a line", d: "Medium", p: "Write ~step(w, xs, ys, lr)~ for the model ~y = w * x~. The loss is the average of ~(w * x - y) ** 2~. Return the new ~w~ after one step. Use the formula for the slope, not a measurement.",
      starter: "def step(w, xs, ys, lr):\n    return w", hint: "The slope is the average of ~2 * (w * x - y) * x~.",
      tests: [["step(0.0, [1, 2], [2, 4], 0.1)", "1.0"], ["step(2.0, [1, 2], [2, 4], 0.1)", "2.0"], ["step(1.0, [3], [0], 0.05)", "0.1"]],
      sol: "def step(w, xs, ys, lr):\n    slope = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)\n    return w - lr * slope" },
  ] });

lesson({ id: "backprop", stage: 2, title: "Backpropagation",
  about: "Getting the slope for every parameter in one pass, by going backwards.", mins: 40, viz: "backprop",
  body: `A big formula is made of small steps such as adding and multiplying. For each small step it's easy to say how the result changes when an input changes:
- If ~c = a + b~, then c grows by 1 when a or b grows by 1
- If ~c = a * b~, then c grows by b when a grows by 1, and by a when b grows by 1

To get from the small steps to the whole formula, you multiply along the way. If the loss grows 3 times as fast as c, and c grows 2 times as fast as a, then the loss grows 6 times as fast as a. This is called the *chain rule*.

*Backpropagation* uses that rule from the end to the start. The loss changes at a rate of 1 with itself, so you begin with 1. Then you go back through the steps, and each one hands its inputs their share. When you arrive at the parameters you have all the slopes, for about the cost of running the formula two or three times.

In the code, each ~Value~ remembers which values it was made from and how to pass its gradient back to them. PyTorch does the same, just with whole tables of numbers. The ~Tensor~ class you'll use later in this course is this one with tables, so once you understand these 30 lines there's no magic left in it.`,
  code: [
    { t: "A tiny version of PyTorch", c: String.raw`class Value:
    def __init__(self, data, parents=(), back=lambda g: None):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, back

    def __add__(self, other):
        def back(g):
            self.grad += g                   # adding passes it on unchanged
            other.grad += g
        return Value(self.data + other.data, (self, other), back)

    def __mul__(self, other):
        def back(g):
            self.grad += g * other.data      # multiplied by the other one
            other.grad += g * self.data
        return Value(self.data * other.data, (self, other), back)

    def backward(self):
        order, seen = [], set()
        def visit(v):                        # inputs come before results
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v.back(v.grad)

w, x, b = Value(2.0), Value(-3.0), Value(10.0)
loss = (w * x + b) * w
loss.backward()

print("loss", loss.data)
print("slopes: w", w.grad, " x", x.grad, " b", b.grad)

h = 0.0001                                   # check w by measuring
f = lambda w: (w * -3.0 + 10.0) * w
print("measured w", round((f(2 + h) - f(2 - h)) / (2 * h), 3))` },
  ],
  traps: ["Use ~+=~ for gradients. A value that is used twice gets a share from both places, like ~w~ in the example.", "Because gradients add up, you have to set them back to 0 before the next step. Forgetting this is the most common bug in training loops."],
  quiz: [
    { q: "~c = a * b~ with a = 4 and b = 5. The gradient of c is 2. What is the gradient of a?", o: ["8", "10", "2"], a: 1, w: "The gradient of c times the other input, 2 × 5." },
    { q: "Why go backwards and not forwards?", o: ["One pass gives the slopes for all parameters", "Forwards is less exact", "Python needs it"], a: 0, w: "There's one loss and there are many parameters. Starting from the loss, you share all the work." }],
  ex: { p: "The ~Value~ class is loaded, but without subtraction. Write ~subtract(a, b)~, which returns a new ~Value~ for a - b, with a ~back~ function that passes on the right gradients.", pre: "value",
    setup: String.raw`def slopes(f, *nums):
    vs = [Value(n) for n in nums]
    out = f(*vs)
    out.backward()
    return [out.data] + [v.grad for v in vs]
`,
    starter: String.raw`def subtract(a, b):
    def back(g):
        pass            # change a.grad and b.grad
    return Value(0.0, (a, b), back)`,
    hint: "If b grows by 1, a - b shrinks by 1, so b gets ~-g~.",
    tests: [["slopes(subtract, 7.0, 4.0)", "[3.0, 1.0, -1.0]"], ["slopes(lambda a, b: subtract(a, b) * a, 3.0, 1.0)", "[6.0, 5.0, -3.0]"], ["slopes(lambda a: subtract(a, a), 5.0)", "[0.0, 0.0]"]],
    sol: String.raw`def subtract(a, b):
    def back(g):
        a.grad += g
        b.grad -= g
    return Value(a.data - b.data, (a, b), back)` },
  do: [
    { id: "relu-back", t: "Add ReLU", d: "Medium", pre: "value", p: "Write ~relu(a)~ for a ~Value~. It lets positive numbers through and turns negative ones into 0. The gradient passes through only where the number was positive.",
      setup: "def slopes(f, *nums):\n    vs = [Value(n) for n in nums]\n    out = f(*vs)\n    out.backward()\n    return [out.data] + [v.grad for v in vs]\n",
      starter: "def relu(a):\n    def back(g):\n        pass\n    return Value(0.0, (a,), back)", hint: "The output is ~max(0.0, a.data)~. In ~back~, add ~g~ only if ~a.data > 0~.",
      tests: [["slopes(relu, 3.0)", "[3.0, 1.0]"], ["slopes(relu, -2.0)", "[0.0, 0.0]"], ["slopes(lambda a, b: relu(a * b) * b, 2.0, 3.0)", "[18.0, 9.0, 12.0]"]],
      sol: "def relu(a):\n    def back(g):\n        if a.data > 0:\n            a.grad += g\n    return Value(max(0.0, a.data), (a,), back)" },
    { id: "neuron-by-hand", t: "Backpropagate on paper", d: "Medium", p: "Write ~grads(w, x, b, y)~ for the loss ~(w * x + b - y) ** 2~. Return the slopes for ~w~ and ~b~ as a tuple, using the chain rule and only plain numbers.",
      starter: "def grads(w, x, b, y):\n    return 0.0, 0.0", hint: "Call the inside ~e~. The slope of ~e ** 2~ is ~2 * e~, and e grows by x when w grows by 1.",
      tests: [["grads(2.0, 3.0, 1.0, 5.0)", "(12.0, 4.0)"], ["grads(1.0, 1.0, 0.0, 1.0)", "(0.0, 0.0)"], ["grads(0.0, -2.0, 0.0, 1.0)", "(4.0, -2.0)"]],
      sol: "def grads(w, x, b, y):\n    e = w * x + b - y\n    return 2.0 * e * x, 2.0 * e" },
  ] });

lesson({ id: "numpy", stage: 2, title: "Tables of numbers",
  about: "Just enough NumPy: shapes, matrix multiplication and working on whole rows.", mins: 30, viz: "matmul",
  body: `A model handles millions of numbers, and a Python loop over each one would take far too long. *NumPy* works on whole tables at once and does the loop in fast compiled code. PyTorch looks almost the same, so what you learn here carries over.

Every array has a *shape*. A shape of ~(2, 3)~ means 2 rows and 3 columns. Most bugs in this field are shape bugs, so print ~.shape~ whenever you're lost.

The operation that matters most is *matrix multiplication*, written ~A @ B~. To get the number in row i and column j of the result, you take row i of A and column j of B, multiply them pair by pair, and add everything up. For that to work, A needs as many columns as B has rows. A ~(2, 3)~ times a ~(3, 4)~ gives a ~(2, 4)~.

You can read it as a layer of a neural network. Each row of A is one input, each column of B is a set of weights, and each result says how well that input matches those weights.

When shapes differ, NumPy stretches sides of length 1 to fit. This is *broadcasting*. It saves a lot of typing, but it will also happily do something you didn't mean, without any error.`,
  code: [
    { t: "Shapes, @ and axis", c: String.raw`import numpy as np

A = np.array([[1, 2, 3],
              [4, 5, 6]])
B = np.array([[1, 0],
              [0, 1],
              [2, 2]])

print("A", A.shape, " B", B.shape, " A @ B", (A @ B).shape)
print(A @ B)

print("sum of each column", A.sum(axis=0))
print("sum of each row   ", A.sum(axis=1))
print("kept as a column\n", A.sum(axis=1, keepdims=True))` },
    { t: "Picking and masking", c: String.raw`import numpy as np

table = np.array([[0.1, 0.9],
                  [0.7, 0.3],
                  [0.5, 0.5]])

print(table[[2, 0, 0]])                  # rows 2, 0 and 0 again
print(table[np.arange(3), [1, 0, 1]])    # one number from each row

print(np.tril(np.ones((4, 4))))          # ones on and below the diagonal
print(np.where(table > 0.4, table, -1))  # replace the small ones` },
  ],
  traps: ["~A * B~ multiplies cell by cell and ~A @ B~ is matrix multiplication. They're completely different.", "If you divide rows by their sums, use ~keepdims=True~. Without it a square table is divided along the wrong side and you get no error."],
  quiz: [
    { q: "What is the shape of ~(5, 8) @ (8, 3)~?", o: ["~(5, 3)~", "~(8, 8)~", "It doesn't work"], a: 0, w: "The two 8s in the middle match and disappear." },
    { q: "What is the shape of ~(4, 1) + (1, 6)~?", o: ["It doesn't work", "~(4, 6)~", "~(5, 7)~"], a: 1, w: "Both sides of length 1 are stretched, so every row meets every column." }],
  ex: { p: "Write ~softmax(z)~ for a NumPy table. Every row holds the scores for one position, and every row of the result must add up to 1. Don't use a loop.",
    starter: String.raw`import numpy as np

def softmax(z):
    return z`,
    hint: "Use ~axis=-1, keepdims=True~ both for the maximum and for the sum.",
    tests: [["softmax(np.array([[0.0, 0.0], [5.0, 5.0]]))", "[[0.5, 0.5], [0.5, 0.5]]"], ["softmax(np.array([[1.0, 2.0, 3.0], [1000.0, 0.0, 0.0]]))", "[[0.0900306, 0.2447285, 0.6652410], [1.0, 0.0, 0.0]]"], ["softmax(np.zeros((2, 4))).shape", "(2, 4)"]],
    sol: String.raw`import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)` },
  do: [
    { id: "matmul-lists", t: "Matrix multiplication with loops", d: "Medium", p: "Write ~matmul(A, B)~ for plain Python lists of rows, without NumPy. Return ~None~ if the shapes don't fit.",
      starter: "def matmul(A, B):\n    return []", hint: "~zip(*B)~ gives you the columns of ~B~.",
      tests: [["matmul([[1, 2, 3], [4, 5, 6]], [[1, 0], [0, 1], [2, 2]])", "[[7, 8], [16, 17]]"], ["matmul([[2]], [[3, 4]])", "[[6, 8]]"], ["matmul([[1, 2]], [[1, 2]])", "None"]],
      sol: "def matmul(A, B):\n    if len(A[0]) != len(B):\n        return None\n    return [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]" },
    { id: "loss-numpy", t: "Loss without a loop", d: "Medium", p: "Write ~nll(probs, targets)~. ~probs~ is a table with one row per position and ~targets~ an array with the right token for each. Return the average of -ln(probability of the right token), with no loop.",
      starter: "import numpy as np\n\ndef nll(probs, targets):\n    return 0.0", hint: "~probs[np.arange(len(targets)), targets]~ picks one number from each row.",
      tests: [["nll(np.array([[0.5, 0.5], [0.25, 0.75]]), np.array([0, 0]))", "1.0397208"], ["nll(np.array([[1.0, 0.0]]), np.array([0]))", "0.0"]],
      sol: "import numpy as np\n\ndef nll(probs, targets):\n    picked = probs[np.arange(len(targets)), targets]\n    return float(-np.log(picked).mean())" },
  ] });

lesson({ id: "one-layer", stage: 2, title: "A model that learns",
  about: "The bigram table again, but this time gradient descent fills it in.", mins: 30,
  body: `Now you have everything for a real training loop. Start with a table ~W~ of 27 × 27 random scores. To predict what follows letter 5, take row 5 of the table and put it through softmax. That's the whole network, with one layer.

You need the slope of the loss for every score in the table. For softmax followed by cross-entropy the result is surprisingly short: it's the probability the model gave, minus 1 if that token was the right one. Say the model gave "n" 30% and "n" was right. Then the slope is 0.3 - 1 = -0.7, and the step pushes this score up. All the wrong tokens have a positive slope and get pushed down.

The loop has four parts, and it stays the same for the largest models in the world:
- Make predictions for a batch
- Work out the loss
- Work out the gradients
- Move every parameter a little in the direction that lowers the loss

The loss ends up near 2.5, the same as with counting, because both models can only see one letter. So why do it the hard way? You can't extend the counting table to long contexts, but you can put any network you like into this loop.`,
  code: [
    { t: "Train the table", pre: "names batch", slow: 1, limit: 30, c: String.raw`rng = np.random.default_rng(0)
W = rng.normal(0, 0.1, (27, 27))              # random scores to begin with

def softmax(z):
    e = np.exp(z - z.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)

history = []
for step in range(1, 401):
    x, y = get_batch(train_ids, block=16, size=32, rng=rng)
    x, y = x.reshape(-1), y.reshape(-1)       # one long row of examples

    probs = softmax(W[x])                     # 1. predict
    right = probs[np.arange(len(y)), y]
    loss = -np.log(right).mean()              # 2. loss

    d = probs                                 # 3. gradient: probs - 1 at the right token
    d[np.arange(len(y)), y] -= 1
    grad = np.zeros_like(W)
    np.add.at(grad, x, d / len(y))

    W -= 20 * grad                            # 4. update
    history.append(loss)
    if step % 100 == 0:
        print(f"step {step}  loss {np.mean(history[-50:]):.3f}")

best = np.argsort(-W[stoi["c"]])[:3]
print("after c:", [chars[i] for i in best])
plot(history, labels=["loss"])` },
  ],
  traps: ["The loss of one batch jumps around, because each batch is different. Look at the average of the last steps.", "A learning rate of 20 is only fine here because each row gets a tiny share of the gradient. For deep networks you'll use values like 0.001."],
  quiz: [
    { q: "The model gave the right token 0.9. What is the slope for its score?", o: ["-0.1", "0.9", "-0.9"], a: 0, w: "0.9 - 1 = -0.1. The model was almost right, so there's only a small push." },
    { q: "Why can't this model get below the counting model on the training text?", o: ["The learning rate is too high", "Counting already gives the best table for one letter of context", "It needs more steps"], a: 1, w: "The shares from counting are exactly the probabilities with the lowest loss. Training moves towards the same table." }],
  ex: { p: "Write ~step(W, x, y, lr)~. ~W~ is a table of scores, ~x~ and ~y~ are arrays of tokens. Return the new table after one step of gradient descent on the average loss. ~softmax~ is already loaded.",
    setup: String.raw`import numpy as np
def softmax(z):
    e = np.exp(z - z.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)
`,
    starter: String.raw`import numpy as np

def step(W, x, y, lr):
    probs = softmax(W[x])
    grad = np.zeros_like(W)
    # fill grad, then move W
    return W`,
    hint: "Subtract 1 from ~probs~ at the right tokens, divide by ~len(y)~, and add each row to ~grad~ with ~np.add.at(grad, x, d)~.",
    tests: [["step(np.zeros((2, 2)), np.array([0]), np.array([1]), 1.0)", "[[-0.5, 0.5], [0.0, 0.0]]"], ["step(np.zeros((2, 2)), np.array([0, 0]), np.array([1, 1]), 1.0)", "[[-0.5, 0.5], [0.0, 0.0]]"], ["step(np.zeros((2, 2)), np.array([0, 1]), np.array([0, 1]), 2.0)", "[[0.5, -0.5], [-0.5, 0.5]]"]],
    sol: String.raw`import numpy as np

def step(W, x, y, lr):
    d = softmax(W[x])
    d[np.arange(len(y)), y] -= 1
    grad = np.zeros_like(W)
    np.add.at(grad, x, d / len(y))
    return W - lr * grad` },
  do: [
    { id: "one-hot", t: "One-hot rows", d: "Easy", p: "Picking row 5 of ~W~ is the same as multiplying a row that is 0 everywhere and 1 at position 5 with ~W~. Write ~one_hot(ids, n)~, which returns a table of such rows with ~n~ columns.",
      starter: "import numpy as np\n\ndef one_hot(ids, n):\n    return np.zeros((len(ids), n))", hint: "~np.eye(n)~ already contains all possible rows.",
      tests: [["one_hot([1, 0], 3)", "[[0.0, 1.0, 0.0], [1.0, 0.0, 0.0]]"], ["(one_hot([2], 3) @ np.array([[1.0], [2.0], [7.0]]))", "[[7.0]]"]],
      sol: "import numpy as np\n\ndef one_hot(ids, n):\n    return np.eye(n)[ids]" },
    { id: "logit-slope", t: "The slope of the scores", d: "Medium", p: "Write ~score_slopes(scores, target)~ for one position, with plain Python lists. Return the slope of the cross-entropy loss for each score.",
      starter: "import math\n\ndef score_slopes(scores, target):\n    return scores", hint: "Softmax first. Then subtract 1 at the target.",
      tests: [["score_slopes([0.0, 0.0], 0)", "[-0.5, 0.5]"], ["score_slopes([1.0, 2.0, 3.0], 1)", "[0.0900306, -0.7552715, 0.6652410]"], ["sum(score_slopes([4.0, -1.0, 0.3], 2))", "0.0"]],
      sol: "import math\n\ndef score_slopes(scores, target):\n    top = max(scores)\n    powers = [math.exp(s - top) for s in scores]\n    probs = [p / sum(powers) for p in powers]\n    return [p - (i == target) for i, p in enumerate(probs)]" },
  ] });

lesson({ id: "embeddings", stage: 2, title: "Embeddings",
  about: "Giving each token a list of numbers, so the model can see what tokens have in common.", mins: 30, viz: "cosine",
  body: `So far a token is just a number, and the model has no way to know that "a" and "e" are both vowels. Give each token a short list of numbers, say 10 of them, and let training decide what they should be. This list is the token's *embedding*, and you can think of it as a position on a map.

Tokens that are used in similar ways end up close together, because it helps the predictions. Whatever the model learns about one of them then also works for its neighbours. In large models this happens with meanings too, so "king" and "queen" land near each other. To compare two embeddings, people often use *cosine similarity*, which looks at the angle between them. It's 1 for the same direction, 0 for nothing in common, and -1 for opposite.

With embeddings you can finally look at more than one letter. Take the last three letters, put their embeddings next to each other, and send that through two layers of weights. Between the layers you need something that isn't a straight line. ReLU, which turns negative numbers into 0, is enough. Without it, two layers would collapse into one.

A model like this was published in 2003 and beats the bigram model clearly. Its weak point is the fixed window. Each place in the window has its own weights, so what it learns about a letter in the first place doesn't help in the second. Attention, in the next stage, solves that.`,
  code: [
    { t: "Look at three letters", pre: "names batch tensor", slow: 1, limit: 60, c: String.raw`rng = np.random.default_rng(0)
context, dim, hidden = 3, 10, 64

emb = Tensor(rng.normal(0, 0.1, (27, dim)))              # one row per letter
W1 = Tensor(rng.normal(0, 0.1, (context * dim, hidden)))
b1 = Tensor(np.zeros(hidden))
W2 = Tensor(rng.normal(0, 0.1, (hidden, 27)))
params = [emb, W1, b1, W2]

def model(x):                                            # x: (examples, 3)
    e = emb[x].reshape(len(x), context * dim)            # side by side
    h = (e @ W1 + b1).relu()
    return h @ W2

def examples(ids, n):
    s = rng.integers(0, len(ids) - context, n)
    return np.stack([ids[i:i + context] for i in s]), ids[s + context]

history = []
for step in range(1, 2001):
    x, y = examples(train_ids, 64)
    loss = cross_entropy(model(x), y)
    for p in params:
        p.grad = None
    loss.backward()
    lr = 0.5 if step < 1500 else 0.1
    for p in params:
        p.data -= lr * p.grad
    history.append(float(loss.data))
    if step % 500 == 0:
        print(f"step {step}  loss {np.mean(history[-200:]):.3f}")

x, y = examples(val_ids, 900)
print("validation loss", round(float(cross_entropy(model(x), y).data), 3))` },
  ],
  traps: ["An embedding table is just a table of weights. The only special thing is that you pick rows from it.", "The single numbers in an embedding usually don't mean anything you can name. Only the distances and directions do."],
  quiz: [
    { q: "Vocabulary of 27, embeddings with 10 numbers. How many parameters does the table have?", o: ["37", "270", "27"], a: 1, w: "One row of 10 for each of the 27 tokens." },
    { q: "Why do you need ReLU between two layers?", o: ["It makes training faster", "Two layers without it can be replaced by one", "It keeps numbers below 1"], a: 1, w: "~x @ A @ B~ is the same as ~x @ (A @ B)~, which is a single layer." }],
  ex: { p: "Write ~cosine(a, b)~ for two lists of numbers. Multiply them pair by pair and add that up, then divide by the length of a and the length of b. The length of a list is the square root of the sum of its squares.",
    starter: String.raw`import math

def cosine(a, b):
    return 0.0`,
    hint: "~math.sqrt(sum(x * x for x in a))~ is the length of ~a~.",
    tests: [["cosine([1, 0], [2, 0])", "1.0"], ["cosine([1, 0], [0, 3])", "0.0"], ["cosine([1, 2], [-1, -2])", "-1.0"], ["cosine([1, 1], [1, 0])", "0.7071068"]],
    sol: String.raw`import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / math.sqrt(sum(x * x for x in a)) / math.sqrt(sum(y * y for y in b))` },
  do: [
    { id: "nearest", t: "Find the nearest word", d: "Easy", p: "Write ~nearest(word, vectors)~. ~vectors~ maps words to embeddings. Return the other word with the highest cosine similarity.",
      setup: "vecs = {'cat': [0.9, 0.8, 0.1], 'dog': [0.8, 0.9, 0.2], 'car': [0.1, 0.0, 0.9], 'bus': [0.0, 0.2, 1.0]}\n",
      starter: "import math\n\ndef cosine(a, b):\n    dot = sum(x * y for x, y in zip(a, b))\n    return dot / math.sqrt(sum(x * x for x in a)) / math.sqrt(sum(y * y for y in b))\n\ndef nearest(word, vectors):\n    return word", hint: "Leave out the word itself, then use ~max~ with a ~key~.",
      tests: [["nearest('cat', vecs)", "'dog'"], ["nearest('car', vecs)", "'bus'"]],
      sol: "import math\n\ndef cosine(a, b):\n    dot = sum(x * y for x, y in zip(a, b))\n    return dot / math.sqrt(sum(x * x for x in a)) / math.sqrt(sum(y * y for y in b))\n\ndef nearest(word, vectors):\n    others = [w for w in vectors if w != word]\n    return max(others, key=lambda w: cosine(vectors[word], vectors[w]))" },
    { id: "mlp-params", t: "Count the parameters", d: "Easy", p: "Write ~count(vocab, context, dim, hidden)~ for the model in the example. It has an embedding table, a first layer with one bias per hidden number, and a second layer without bias.",
      starter: "def count(vocab, context, dim, hidden):\n    return 0", hint: "The first layer has ~context * dim~ inputs and ~hidden~ outputs.",
      tests: [["count(27, 3, 10, 64)", "3982"], ["count(100, 4, 8, 32)", "5056"]],
      sol: "def count(vocab, context, dim, hidden):\n    return vocab * dim + context * dim * hidden + hidden + hidden * vocab" },
  ] });
