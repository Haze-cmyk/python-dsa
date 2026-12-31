lesson({ id: "adam", stage: 5, title: "A better way to step",
  about: "Adam, the optimizer that gives every parameter its own step size.", mins: 25,
  body: `Plain gradient descent uses one learning rate for all parameters. In a big model that's a problem, because some parameters get large gradients all the time and others hardly any. A step that's right for the first group is far too small for the second.

*Adam* fixes this by remembering two things for each parameter. The first is a running average of its gradients. When the gradient keeps pointing the same way the average stays large, and when it jumps back and forth it mostly cancels out. The second is a running average of the squared gradients, which says how big they usually are.

Then it divides the first by the square root of the second. A parameter with small but steady gradients now takes steps about as big as one with huge gradients, and the learning rate decides roughly how far any parameter moves in one step.

Both averages start at 0, so they're too small in the beginning. Adam corrects that by dividing by ~1 - 0.9 ** t~, where t is the number of the step. After a while this is almost 1 and makes no difference.

Large models are trained with AdamW, which is Adam plus *weight decay*. At every step it also shrinks each weight by a tiny part, so that weights only stay large if they're needed. It's also common to raise the learning rate slowly in the first steps and lower it again towards the end. You'll write that schedule in the practice tasks.`,
  code: [
    { t: "One steep direction, one flat one", c: String.raw`def slopes(a, b):                     # loss = 50 * a**2 + 0.5 * b**2
    return 100 * a, 1 * b

def loss(a, b):
    return 50 * a ** 2 + 0.5 * b ** 2

a, b = 1.0, 1.0                       # plain gradient descent
plain = []
for step in range(60):
    ga, gb = slopes(a, b)
    a, b = a - 0.015 * ga, b - 0.015 * gb
    plain.append(loss(a, b))
print(f"plain  a = {a:.3f}  b = {b:.3f}")

w, m, v = [1.0, 1.0], [0, 0], [0, 0]  # Adam
adam = []
for t in range(1, 61):
    for i, g in enumerate(slopes(*w)):
        m[i] = 0.9 * m[i] + 0.1 * g               # average gradient
        v[i] = 0.99 * v[i] + 0.01 * g ** 2        # average squared gradient
        m_hat = m[i] / (1 - 0.9 ** t)
        v_hat = v[i] / (1 - 0.99 ** t)
        w[i] -= 0.05 * m_hat / (v_hat ** 0.5 + 1e-8)
    adam.append(loss(*w))
print(f"Adam   a = {w[0]:.3f}  b = {w[1]:.3f}")

plot([min(x, 1) for x in plain], [min(x, 1) for x in adam], labels=["plain", "Adam"])`, slow: 1 },
  ],
  traps: ["Every parameter needs its own two averages. If you share them, you lose the whole benefit.", "Adam needs a much smaller learning rate than plain gradient descent, because it already brings the steps to a similar size. Between 0.0001 and 0.001 is typical for large models."],
  quiz: [
    { q: "One parameter always has a gradient of 0.001, another always 10. How do their first Adam steps compare?", o: ["The second is 10,000 times bigger", "They're about the same size", "The first one doesn't move"], a: 1, w: "Each gradient is divided by its own usual size, so both come out near 1 before the learning rate." },
    { q: "How much memory does Adam need besides the parameters and gradients?", o: ["None", "Two extra numbers per parameter", "One number for the whole model"], a: 1, w: "One running average of the gradient and one of its square, for every parameter." }],
  ex: { p: "Write ~adam_step(p, g, m, v, t, lr)~ for a single parameter ~p~ with gradient ~g~. Return the new ~p~, ~m~ and ~v~. Use 0.9 and 0.99 for the averages and add 1e-8 after the square root.",
    starter: String.raw`def adam_step(p, g, m, v, t, lr):
    return p, m, v`,
    hint: "Update ~m~ and ~v~ first. Use the corrected versions only for the step, and return the uncorrected ones.",
    tests: [["adam_step(1.0, 0.5, 0.0, 0.0, 1, 0.1)", "(0.9, 0.05, 0.0025)"], ["adam_step(0.9, -0.5, 0.05, 0.0025, 2, 0.1)", "(0.9052632, -0.005, 0.004975)"], ["adam_step(2.0, 0.0, 0.0, 0.0, 1, 0.1)", "(2.0, 0.0, 0.0)"]],
    sol: String.raw`def adam_step(p, g, m, v, t, lr):
    m = 0.9 * m + 0.1 * g
    v = 0.99 * v + 0.01 * g ** 2
    m_hat = m / (1 - 0.9 ** t)
    v_hat = v / (1 - 0.99 ** t)
    return p - lr * m_hat / (v_hat ** 0.5 + 1e-8), m, v` },
  do: [
    { id: "clip-gradients", t: "Clip the gradients", d: "Easy", p: "One strange batch can produce a huge gradient and ruin the model. Write ~clip(grads, limit)~. Work out the length of the whole list, which is the square root of the sum of squares. If it's above ~limit~, scale all numbers down so the length is exactly ~limit~.",
      starter: "def clip(grads, limit):\n    return []", hint: "Multiply every number by ~limit / length~.",
      tests: [["clip([3.0, 4.0], 1.0)", "[0.6, 0.8]"], ["clip([3.0, 4.0], 10.0)", "[3.0, 4.0]"], ["clip([0.0, 0.0], 1.0)", "[0.0, 0.0]"]],
      sol: "def clip(grads, limit):\n    length = sum(g * g for g in grads) ** 0.5\n    if length <= limit:\n        return grads\n    return [g * limit / length for g in grads]" },
    { id: "lr-schedule", t: "Warm up, then slow down", d: "Medium", p: "Write ~rate(step, warm, total, top)~. For steps 0 to ~warm - 1~ the learning rate rises evenly and reaches ~top~ at the last of them, so step 0 gives ~top / warm~. After that it falls along half a cosine wave, from ~top~ at step ~warm~ to 0 at step ~total~.",
      starter: "import math\n\ndef rate(step, warm, total, top):\n    return top", hint: "In the second part, let ~x~ go from 0 to 1. Then the rate is ~top * 0.5 * (1 + math.cos(math.pi * x))~.",
      tests: [["rate(0, 10, 110, 1.0)", "0.1"], ["rate(9, 10, 110, 1.0)", "1.0"], ["rate(10, 10, 110, 1.0)", "1.0"], ["rate(60, 10, 110, 1.0)", "0.5"], ["rate(110, 10, 110, 1.0)", "0.0"]],
      sol: "import math\n\ndef rate(step, warm, total, top):\n    if step < warm:\n        return top * (step + 1) / warm\n    x = (step - warm) / (total - warm)\n    return top * 0.5 * (1 + math.cos(math.pi * x))" },
  ] });

lesson({ id: "train-gpt", stage: 5, title: "Train your GPT",
  about: "The full training loop, and then your own model makes up names.", mins: 30,
  body: `This is what the course has been working towards. You have the data, the model, the loss, the gradients and Adam, and now you run them in a loop. It's the same four steps as in the one-layer model: predict, measure, go backwards, update.

Press Run and give it a little time. The loss starts above 3.3, which is about what you get for guessing. In the first hundred steps it drops fast, because the model finds out which letters are common and which ones follow each other. After that it gets slower. Now the model has to learn things that need more context, such as how long names are and how they tend to end.

Then look at the validation loss. The bigram model got 2.49 on the same text, and your GPT gets to about 2.3. That may not sound like much, but compare the names it writes with the ones from the bigram lesson.

To write a name, you start with a newline, since that's what comes before every name. The model gives its scores for the next letter, you turn the last row into probabilities, pick one, add it to the text, and go around again until the next newline.

A real LLM is trained with this same loop. It has more parameters, more text, many computers sharing the work, and a lot of care about details, but you'd recognise every step.

When it works, try changing something. Make ~dim~ bigger, use one layer or three, or change the learning rate, and see what happens to the validation loss. If you double the number of steps, the training loss gets better and the validation loss gets worse. The next lesson is about why.`,
  code: [
    { t: "Train it and let it write", pre: "names batch tensor gpt adam", slow: 1, limit: 180, c: String.raw`rng = np.random.default_rng(0)
model = GPT(vocab=27, block=16, dim=32, heads=4, layers=2)
opt = Adam(model.params(), lr=0.005)
steps = 500

history = []
for step in range(1, steps + 1):
    x, y = get_batch(train_ids, model.block, 32, rng)
    loss = cross_entropy(model(x), y)              # predict and measure
    opt.zero_grad()
    loss.backward()                                # go backwards
    opt.lr = 0.005 * (1 - step / (steps + 1))      # slow down towards the end
    opt.step()                                     # update
    history.append(float(loss.data))
    if step == 1 or step % 100 == 0:
        print(f"step {step:4}  loss {np.mean(history[-50:]):.3f}")

x, y = get_batch(val_ids, model.block, 256, rng)
print("validation loss", round(float(cross_entropy(model(x), y).data), 3))

def write_name():
    ids = [0]                                      # a newline starts a name
    while len(ids) < model.block:
        scores = model([ids]).data[0, -1]          # guesses after the last token
        p = np.exp(scores - scores.max())
        new = int(rng.choice(27, p=p / p.sum()))
        if new == 0:
            break
        ids.append(new)
    return decode(ids[1:])

print("new names:", ", ".join(write_name() for _ in range(12)))
plot(history, labels=["training loss"])` },
  ],
  traps: ["Set the gradients back before every ~backward()~. If the loss falls at first and then goes wild, check this first.", "Check a new model by training it on one single batch. If it can't get the loss close to 0 there, there's a bug, and more data won't help."],
  quiz: [
    { q: "The loss stays at 3.3 and doesn't move at all. What is most likely?", o: ["The model needs more layers", "The parameters aren't being updated", "The text is too short"], a: 1, w: "Even a poor model gets below pure guessing quickly. Check the gradients, the learning rate and whether the update really changes the parameters." },
    { q: "Why does writing start with a newline token?", o: ["The model needs some input, and in the training text a newline comes before each name", "It makes the output random", "Token 0 is always the best start"], a: 0, w: "The model has learned what follows a newline, which is the first letter of a name." }],
  ex: { p: "Write ~train_step(model, opt, x, y)~. Do one full step on the batch and return the loss as a plain float. ~GPT~, ~Adam~ and ~cross_entropy~ are loaded.", pre: "names batch tensor gpt adam",
    setup: String.raw`def practise(steps):
    rng = np.random.default_rng(0)
    model = GPT(27, block=8, dim=16, heads=2, layers=1)
    opt = Adam(model.params(), lr=0.01)
    x, y = get_batch(train_ids, 8, 16, rng)
    return [train_step(model, opt, x, y) for _ in range(steps)]
`,
    starter: String.raw`def train_step(model, opt, x, y):
    # predict, measure, clear old gradients, go backwards, update
    return 0.0`,
    hint: "The five lines are all in the loop above. ~float(loss.data)~ gives a plain number.",
    tests: [["type(practise(1)[0]).__name__", "'float'"], ["3 < practise(1)[0] < 4", "True"], ["practise(60)[-1] < 1.5", "True"]],
    sol: String.raw`def train_step(model, opt, x, y):
    loss = cross_entropy(model(x), y)
    opt.zero_grad()
    loss.backward()
    opt.step()
    return float(loss.data)` },
  do: [
    { id: "count-epochs", t: "How often does it see the text?", d: "Easy", p: "One pass over the whole training text is called an epoch. Write ~epochs(steps, batch, block, tokens)~, which returns how many passes a training run is worth, as a float.",
      starter: "def epochs(steps, batch, block, tokens):\n    return 0.0", hint: "Each step trains on ~batch * block~ tokens.",
      tests: [["epochs(10, 2, 5, 100)", "1.0"], ["epochs(1000, 32, 16, 7453)", "68.697169"], ["epochs(1, 1, 1, 4)", "0.25"]],
      sol: "def epochs(steps, batch, block, tokens):\n    return steps * batch * block / tokens" },
    { id: "smooth-loss", t: "Smooth a jumpy loss", d: "Easy", p: "Write ~smooth(losses, keep)~. Start with the first loss. After that, each new value is ~keep~ times the last smoothed value plus ~1 - keep~ times the new loss. Return the whole list.",
      starter: "def smooth(losses, keep):\n    return []", hint: "Keep the last smoothed value in a variable and append it each time.",
      tests: [["smooth([4.0, 2.0, 2.0], 0.5)", "[4.0, 3.0, 2.5]"], ["smooth([1.0, 5.0], 0.0)", "[1.0, 5.0]"], ["smooth([3.0], 0.9)", "[3.0]"]],
      sol: "def smooth(losses, keep):\n    out = [losses[0]]\n    for x in losses[1:]:\n        out.append(keep * out[-1] + (1 - keep) * x)\n    return out" },
  ] });

lesson({ id: "overfitting", stage: 5, title: "Learning or memorising",
  about: "How to tell whether the model understood something or only remembers the training text.", mins: 25,
  body: `A model with enough parameters can simply remember its training text. The training loss gets lower and lower, and yet the model gets worse on text it hasn't seen. This is *overfitting*, and you can't notice it from the training loss alone.

That's why you put some text aside at the start. Every now and then you work out the loss on it, without training on it. As long as both numbers go down together, the model is learning things that hold for other text too. When the validation loss turns around and climbs while the training loss keeps falling, it has started to memorise.

In the example, the GPT only gets about 90 names to learn from, so you can watch this happen within a few hundred steps.

There are several things you can do about it:
- Get more text, which helps more than anything else
- Stop at the step where the validation loss was lowest, which is called *early stopping*
- Make the model smaller
- Use *dropout*, which sets random numbers inside the model to 0 during training, so it can't rely on any single one

The opposite is called *underfitting*. If both losses are high and close together, the model is too small or hasn't trained for long enough.

Very large models see most of their text only once or a few times, so classic overfitting is less of a worry for them. They do still remember passages that appear many times, which is one reason why people remove copies from the training text.`,
  code: [
    { t: "Too little text", pre: "names batch tensor gpt adam", slow: 1, limit: 180, c: String.raw`rng = np.random.default_rng(0)
few = train_ids[:600]                              # only about 90 names
model = GPT(vocab=27, block=16, dim=32, heads=4, layers=2)
opt = Adam(model.params(), lr=0.005)
val_x, val_y = get_batch(val_ids, 16, 128, rng)    # always the same check

train_curve, val_curve, recent = [], [], []
for step in range(1, 601):
    x, y = get_batch(few, 16, 32, rng)
    loss = cross_entropy(model(x), y)
    opt.zero_grad()
    loss.backward()
    opt.step()
    recent.append(float(loss.data))
    if step % 25 == 0:
        val = float(cross_entropy(model(val_x), val_y).data)
        train_curve.append(np.mean(recent))
        val_curve.append(val)
        recent = []
        if step % 100 == 0:
            print(f"step {step}  training {train_curve[-1]:.2f}  validation {val:.2f}")

best = int(np.argmin(val_curve))
print("best validation loss", round(val_curve[best], 2), "at step", (best + 1) * 25)
plot(train_curve, val_curve, labels=["training", "validation"])` },
  ],
  traps: ["If you try fifty settings and keep the one with the best validation loss, you've fitted your choice to that text. Keep a third part, the test text, and look at it only once at the end.", "Turn dropout off when you check the model or write text with it."],
  quiz: [
    { q: "Training loss 0.4, validation loss 3.1. What is going on?", o: ["Overfitting", "Underfitting", "All is well"], a: 0, w: "The model knows its training text almost by heart and does badly on anything new." },
    { q: "Training loss 2.9, validation loss 2.9. What do you try?", o: ["More dropout", "A bigger model or longer training", "Less text"], a: 1, w: "Both are high and equal, so the model hasn't learned enough yet. That's underfitting." }],
  ex: { p: "Write ~stop_at(losses, patience)~. ~losses~ has the validation loss of each check. Go through them and stop as soon as there have been ~patience~ checks in a row without a new lowest value. Return the position of the lowest loss seen up to then.",
    starter: String.raw`def stop_at(losses, patience):
    return 0`,
    hint: "Remember the position of the best loss. If ~i - best >= patience~, stop.",
    tests: [["stop_at([3.0, 2.5, 2.4, 2.6, 2.7, 1.0], 2)", "2"], ["stop_at([3.0, 2.5, 2.4, 2.6, 2.7, 1.0], 3)", "5"], ["stop_at([5.0, 4.0, 3.0], 1)", "2"], ["stop_at([1.0, 1.0, 1.0], 2)", "0"]],
    sol: String.raw`def stop_at(losses, patience):
    best = 0
    for i, loss in enumerate(losses):
        if loss < losses[best]:
            best = i
        elif i - best >= patience:
            break
    return best` },
  do: [
    { id: "dropout", t: "Dropout", d: "Easy", p: "Write ~dropout(x, r, p)~. ~x~ and ~r~ are lists of the same length, and ~r~ holds random numbers from 0 to 1. Where ~r~ is below ~p~, the number becomes 0. Divide the others by ~1 - p~, so that the total stays about the same on average.",
      starter: "def dropout(x, r, p):\n    return x", hint: "Go through both lists with ~zip(x, r)~.",
      tests: [["dropout([1.0, 2.0, 3.0], [0.1, 0.9, 0.5], 0.5)", "[0.0, 4.0, 6.0]"], ["dropout([1.0, 2.0], [0.3, 0.1], 0.2)", "[1.25, 0.0]"], ["dropout([7.0], [0.0], 0.0)", "[7.0]"]],
      sol: "def dropout(x, r, p):\n    return [0.0 if q < p else v / (1 - p) for v, q in zip(x, r)]" },
    { id: "diagnose", t: "Read the two losses", d: "Easy", p: "Write ~diagnose(train, val, start)~, where ~start~ is the loss of pure guessing. If ~val~ is more than 0.3 above ~train~, return ~'overfitting'~. Otherwise, if ~train~ is above 80% of ~start~, return ~'underfitting'~. Otherwise return ~'fine'~.",
      starter: "def diagnose(train, val, start):\n    return ''", hint: "Two ~if~ lines and a last ~return~, in this order.",
      tests: [["diagnose(0.4, 3.1, 3.3)", "'overfitting'"], ["diagnose(2.9, 2.95, 3.3)", "'underfitting'"], ["diagnose(2.1, 2.3, 3.3)", "'fine'"]],
      sol: "def diagnose(train, val, start):\n    if val - train > 0.3:\n        return 'overfitting'\n    if train > 0.8 * start:\n        return 'underfitting'\n    return 'fine'" },
  ] });

lesson({ id: "kv-cache", stage: 5, title: "Writing faster",
  about: "Why you shouldn't work out the same keys and values again for every new token.", mins: 25,
  body: `Your loop for writing text does a lot of work twice. To get token 100 it sends 99 tokens through the model, and to get token 101 it sends 100 tokens through, although 99 of them are the same as before.

Look at what a new token needs from the old ones. In attention it compares its own query with all the earlier keys, and then mixes the earlier values. The old tokens can't see the new one because of the causal mask, so their keys and values don't change when it arrives. You can work them out once and keep them.

This store is the *KV cache*. With it, you send only the newest token through the model. In each layer you work out its query, key and value, add the key and the value to the store, and let the query look at everything in there. The result is exactly the same as before.

The price is memory. The cache holds a key and a value for every token, in every layer and every head, and for long texts it can get as large as the model itself. That's why many models let several heads share the same keys and values, which is called *grouped-query attention*.

It also explains something you may have noticed in chat programs. There's a short wait before the first word, while the model reads your whole text and fills the cache, and then the words come out at a steady speed.`,
  code: [
    { t: "The same result with one token at a time", c: String.raw`import numpy as np
rng = np.random.default_rng(0)

T, dim = 6, 8
x = rng.normal(size=(T, dim))                  # 6 tokens that arrive one by one
Wq, Wk, Wv = [rng.normal(0, 0.4, (dim, dim)) for _ in range(3)]

def look(q, K, V):                             # one query, all keys and values so far
    s = K @ q / np.sqrt(dim)
    w = np.exp(s - s.max())
    return w / w.sum() @ V

# without a cache: all keys and values again for every new token
slow, made = [], 0
for t in range(1, T + 1):
    K, V = x[:t] @ Wk, x[:t] @ Wv
    made += t
    slow.append(look(x[t - 1] @ Wq, K, V))
print("keys made without a cache:", made)

# with a cache: only the new one
K, V, fast, made = np.zeros((0, dim)), np.zeros((0, dim)), [], 0
for t in range(T):
    K = np.vstack([K, x[t] @ Wk])
    V = np.vstack([V, x[t] @ Wv])
    made += 1
    fast.append(look(x[t] @ Wq, K, V))
print("keys made with a cache:   ", made)
print("same results:", np.allclose(slow, fast))` },
  ],
  traps: ["With a cache, the new token still needs its real position. If you always give it position 0, the text turns into nonsense.", "The cache belongs to one text. Start with an empty one for every new text."],
  quiz: [
    { q: "Why can the old keys and values be reused?", o: ["Earlier tokens never look at later ones, so nothing about them changes", "They're all the same", "Softmax removes them"], a: 0, w: "This is thanks to the causal mask. In a model that also looks ahead, a new token would change everything." }],
  ex: { p: "Write ~cached_step(q, k, v, K, V)~. ~K~ and ~V~ are the NumPy tables with the earlier keys and values, one per row. Add the new ~k~ and ~v~, let ~q~ look at all of them, and return the result together with the new tables.",
    starter: String.raw`import numpy as np

def cached_step(q, k, v, K, V):
    return v, K, V`,
    hint: "~np.vstack([K, k])~ adds a row. The scores are ~K @ q / np.sqrt(len(q))~.",
    tests: [["cached_step(np.zeros(2), np.array([5.0, 6.0]), np.array([4.0]), np.array([[1.0, 2.0]]), np.array([[2.0]]))", "([3.0], [[1.0, 2.0], [5.0, 6.0]], [[2.0], [4.0]])"], ["cached_step(np.ones(1), np.ones(1), np.array([9.0]), np.zeros((0, 1)), np.zeros((0, 1)))", "([9.0], [[1.0]], [[9.0]])"], ["cached_step(np.array([1.0]), np.array([np.log(3.0)]), np.array([4.0]), np.zeros((1, 1)), np.zeros((1, 1)))[0]", "[3.0]"]],
    sol: String.raw`import numpy as np

def cached_step(q, k, v, K, V):
    K, V = np.vstack([K, k]), np.vstack([V, v])
    s = K @ q / np.sqrt(len(q))
    w = np.exp(s - s.max())
    return w / w.sum() @ V, K, V` },
  do: [
    { id: "token-work", t: "Count the work", d: "Medium", p: "Write ~work(prompt, new, cache)~. It returns how many tokens go through the model in total to write ~new~ tokens after a prompt of ~prompt~ tokens. Without a cache, each new token needs the whole text so far. With a cache, the prompt goes through once, and after that only the last written token each time.",
      starter: "def work(prompt, new, cache):\n    return 0", hint: "The first new token always costs ~prompt~. Try prompt = 3 and new = 2 on paper.",
      tests: [["work(3, 2, False)", "7"], ["work(3, 2, True)", "4"], ["work(1000, 500, False)", "624750"], ["work(1000, 500, True)", "1499"]],
      sol: "def work(prompt, new, cache):\n    if cache:\n        return prompt + new - 1\n    return sum(prompt + i for i in range(new))" },
    { id: "cache-size", t: "How big does the cache get?", d: "Easy", p: "Write ~cache_bytes(layers, heads, size, tokens)~. Every token stores a key and a value of ~size~ numbers in each head of each layer, and a number takes 2 bytes. The last test is Llama 3 8B with 8,192 tokens, where groups of heads share their keys and values and 8 sets are left.",
      starter: "def cache_bytes(layers, heads, size, tokens):\n    return 0", hint: "Multiply everything, and don't forget that there's a key and a value.",
      tests: [["cache_bytes(1, 1, 4, 10)", "160"], ["cache_bytes(32, 8, 128, 8192)", "1073741824"]],
      sol: "def cache_bytes(layers, heads, size, tokens):\n    return 2 * layers * heads * size * tokens * 2" },
  ] });
