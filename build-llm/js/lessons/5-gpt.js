lesson({ id: "feed-forward", stage: 4, title: "Feed-forward layers",
  about: "After looking around, each token works on what it found, on its own.", mins: 20,
  body: `Attention lets tokens collect information from each other. What it can't do well is work with what it collected, because mixing values is only a weighted average. That's the job of the *feed-forward layer*, which comes right after it.

It's the small network you built in the embeddings lesson. A first table of weights makes each token's list four times as long, ReLU sets the negative numbers to 0, and a second table brings it back to the old length. The same weights are used for every token, and the tokens don't see each other here.

You can think of each of the many numbers in the middle as a small detector. The first table checks whether some pattern is there, ReLU keeps the ones that fired, and the second table writes down what follows from them. A good part of what a model knows seems to be stored in these layers, and they usually hold about two thirds of all its weights.

GPT-2 uses *GELU* in place of ReLU, which is almost the same curve with a soft corner. Many newer models use a version called SwiGLU, with a third table that decides how much gets through. The differences in quality are small, so ReLU is fine for learning.`,
  code: [
    { t: "Wider, ReLU, back again", c: String.raw`import numpy as np
rng = np.random.default_rng(0)

T, dim = 5, 32
x = rng.normal(size=(T, dim))

up = rng.normal(0, 0.1, (dim, 4 * dim))
bias = np.zeros(4 * dim)
down = rng.normal(0, 0.1, (4 * dim, dim))

h = np.maximum(0, x @ up + bias)
out = h @ down

print(x.shape, "->", h.shape, "->", out.shape)
print("detectors that fired:", (h > 0).mean().round(2))

one = np.maximum(0, x[2] @ up + bias) @ down      # token 2 on its own
print("same result alone?", np.allclose(one, out[2]))
print("weights:", up.size + bias.size + down.size)` },
  ],
  traps: ["ReLU goes between the two tables and not after the second one. The output must be able to be negative.", "Tokens don't exchange anything here. If changing one token changes another one's output in this layer, there's a bug."],
  quiz: [
    { q: "Which part of the model moves information from one token to another?", o: ["Attention", "The feed-forward layer", "Both"], a: 0, w: "The feed-forward layer handles each token on its own." }],
  ex: { p: "Write ~feed_forward(x, up, bias, down)~ for NumPy tables.",
    starter: String.raw`import numpy as np

def feed_forward(x, up, bias, down):
    return x`,
    hint: "~np.maximum(0, ...)~ is ReLU for a whole table.",
    tests: [["feed_forward(np.array([[1.0, 2.0]]), np.array([[1.0, -1.0], [0.0, 0.0]]), np.zeros(2), np.array([[3.0, 0.0], [5.0, 5.0]]))", "[[3.0, 0.0]]"], ["feed_forward(np.array([[1.0], [-1.0]]), np.array([[2.0]]), np.array([1.0]), np.array([[-1.0]]))", "[[-3.0], [0.0]]"]],
    sol: String.raw`import numpy as np

def feed_forward(x, up, bias, down):
    return np.maximum(0, x @ up + bias) @ down` },
  do: [
    { id: "gelu", t: "GELU", d: "Easy", p: "GELU multiplies x by the chance that a normally distributed random number is below x. Write ~gelu(x)~ with the formula x × 0.5 × (1 + erf(x / √2)). Python has ~math.erf~.",
      starter: "import math\n\ndef gelu(x):\n    return x", hint: "Type in the formula. ~math.sqrt(2)~ is √2.",
      tests: [["gelu(0.0)", "0.0"], ["gelu(1.0)", "0.8413447"], ["gelu(-1.0)", "-0.1586553"], ["gelu(10.0)", "10.0"]],
      sol: "import math\n\ndef gelu(x):\n    return x * 0.5 * (1 + math.erf(x / math.sqrt(2)))" },
    { id: "block-share", t: "Where are the weights?", d: "Easy", p: "One block has four attention tables of ~dim~ × ~dim~, and a feed-forward layer with tables of ~dim~ × ~4 dim~ and ~4 dim~ × ~dim~. Ignore biases. Write ~ff_share(dim)~, the share of the block's weights that sit in the feed-forward layer.",
      starter: "def ff_share(dim):\n    return 0.0", hint: "Count both parts, then divide one by the sum.",
      tests: [["ff_share(32)", "0.6666667"], ["ff_share(768)", "0.6666667"]],
      sol: "def ff_share(dim):\n    attention = 4 * dim * dim\n    ff = 2 * dim * 4 * dim\n    return ff / (attention + ff)" },
  ] });

lesson({ id: "residuals", stage: 4, title: "Shortcuts and norms",
  about: "Two small tricks that make it possible to train deep models.", mins: 25,
  body: `One block of attention and feed-forward isn't enough for a good model. GPT-2 stacks between 12 and 48 of them. If you simply put them one after another, though, training hardly works. In each layer the numbers get multiplied, so they either shrink towards 0 or blow up, and the gradients on the way back do the same.

The first fix is the *residual connection*. Instead of ~x = layer(x)~ you write ~x = x + layer(x)~. The layer no longer has to pass everything on, it only adds something to what's already there. On the way back, the gradient can go straight through the plus sign to the first layers without getting weaker.

The second fix is *layer norm*. Before each layer, take the list of numbers of one token, subtract the average, and divide by the spread, so that the average is 0 and the spread is 1. Whatever happened before, the next layer always gets numbers of a similar size. Usually there's also a learned scale and shift afterwards. Your GPT leaves them out to stay short.

A whole block is then two lines:
- ~x = x + attention(norm(x))~
- ~x = x + feed_forward(norm(x))~

You can picture ~x~ as a notebook that runs through the model from bottom to top. Every layer reads it and writes something in it. This order, with the norm first, is called pre-norm, and it trains more easily than the order in the original paper.`,
  code: [
    { t: "Thirty layers, with and without the shortcut", c: String.raw`import numpy as np
rng = np.random.default_rng(0)

dim, layers = 32, 30
x0 = rng.normal(size=dim)
Ws = [rng.normal(0, 0.7 / np.sqrt(dim), (dim, dim)) for _ in range(layers)]

def norm(x):
    x = x - x.mean()
    return x / np.sqrt((x ** 2).mean() + 1e-5)

plain, short = x0, x0
for i, W in enumerate(Ws, 1):
    plain = plain @ W                    # everything goes through the layer
    short = short + norm(short) @ W      # the layer adds to what is there
    if i in (1, 10, 30):
        print(f"layer {i:2}  plain {np.abs(plain).mean():.6f}   with shortcut {np.abs(short).mean():.2f}")` },
    { t: "Layer norm on one token", c: String.raw`import numpy as np

x = np.array([[2.0, 4.0, 6.0, 8.0],
              [200.0, 400.0, 600.0, 800.0]])

mean = x.mean(axis=-1, keepdims=True)
spread = np.sqrt(((x - mean) ** 2).mean(axis=-1, keepdims=True) + 1e-5)

print(((x - mean) / spread).round(2))     # both rows end up equal` },
  ],
  traps: ["The norm works along the numbers of one token. If you use the whole batch or all positions, tokens can see the future through the average.", "Add the small number inside the square root. Without it, a token whose numbers are all equal gives a division by zero."],
  quiz: [
    { q: "What does a layer have to learn if nothing needs to change?", o: ["To copy its input", "To give 0, because of the shortcut", "Nothing, it's skipped"], a: 1, w: "x + 0 = x. Giving 0 is much easier to learn than copying." }],
  ex: { p: "Write ~layer_norm(x)~ for a NumPy table with one token per row. Each row should end up with an average of 0 and a spread of 1. Use ~1e-5~ inside the square root.",
    starter: String.raw`import numpy as np

def layer_norm(x):
    return x`,
    hint: "The spread is the square root of the average of the squared distances from the mean. Use ~axis=-1, keepdims=True~.",
    tests: [["layer_norm(np.array([[1.0, 3.0]]))", "[[-1.0, 1.0]]"], ["layer_norm(np.array([[5.0, 5.0, 5.0], [0.0, 30.0, 60.0]]))", "[[0.0, 0.0, 0.0], [-1.2247449, 0.0, 1.2247449]]"]],
    sol: String.raw`import numpy as np

def layer_norm(x):
    d = x - x.mean(axis=-1, keepdims=True)
    return d / np.sqrt((d ** 2).mean(axis=-1, keepdims=True) + 1e-5)` },
  do: [
    { id: "rms-norm", t: "RMS norm", d: "Easy", p: "Llama and many other models skip the average and only divide each row by the square root of the mean of its squares. Then they multiply by a learned scale. Write ~rms_norm(x, scale)~, with ~1e-5~ inside the square root.",
      starter: "import numpy as np\n\ndef rms_norm(x, scale):\n    return x", hint: "It's ~layer_norm~ without subtracting the mean, times ~scale~.",
      tests: [["rms_norm(np.array([[3.0, 4.0]]), np.array([1.0, 1.0]))", "[[0.8485281, 1.1313708]]"], ["rms_norm(np.array([[2.0, 2.0]]), np.array([5.0, 0.0]))", "[[5.0, 0.0]]"]],
      sol: "import numpy as np\n\ndef rms_norm(x, scale):\n    return x / np.sqrt((x ** 2).mean(axis=-1, keepdims=True) + 1e-5) * scale" },
    { id: "gradient-through", t: "Follow the gradient", d: "Medium", p: "Each layer multiplies by a small number ~w~. Without shortcuts the gradient that reaches the first layer is ~w~ multiplied with itself, once per layer. With shortcuts each layer gives ~1 + w~. Write ~reach(w, layers)~, which returns both results as a tuple.",
      starter: "def reach(w, layers):\n    return 0.0, 0.0", hint: "~**~ is the power operator.",
      tests: [["reach(0.1, 3)", "(0.001, 1.331)"], ["reach(0.5, 1)", "(0.5, 1.5)"], ["reach(0.0, 12)", "(0.0, 1.0)"]],
      sol: "def reach(w, layers):\n    return float(w ** layers), float((1 + w) ** layers)" },
  ] });

lesson({ id: "whole-gpt", stage: 4, title: "The whole GPT",
  about: "Putting all the parts into one class of about 40 lines.", mins: 40, viz: "flow",
  body: `You've built every part, so now you can put them together:
- Look up the embedding of each token and add the embedding of its position
- Send the result through a few blocks, each with attention and feed-forward, with a norm before and a shortcut around each
- Do one last norm, and multiply with a table that gives one score per token in the vocabulary

The scores at each position are the guess for what comes next there. That's a GPT. GPT-2 and GPT-3 have the same plan, only with more blocks, longer lists and a larger vocabulary. Newer open models change some details, such as rotary positions and RMS norm, and you know those as well.

The code uses the ~Tensor~ class, which is your ~Value~ class from the backpropagation lesson for whole tables. It's loaded already, and you can open it below the editor. One thing that looks new is ~qkv~. It's one table that makes the queries, keys and values together, which is shorter to write than three tables.

There's an extra axis for the batch, so the shapes have three parts now, ~(B, T, C)~, for texts in the batch, tokens per text, and numbers per token. Everything still happens along the last two.

The model isn't trained yet, so its loss is a little above ln(27), which is 3.3, and what it writes is noise. Training it is the next step.`,
  code: [
    { t: "A complete GPT", pre: "names batch tensor", slow: 1, limit: 30, c: String.raw`@GPT@
model = GPT(vocab=27)
print("parameters:", sum(p.data.size for p in model.params()))

rng = np.random.default_rng(0)
x, y = get_batch(train_ids, model.block, 32, rng)
logits = model(x)
print("in", x.shape, " out", logits.shape)
print("loss before training:", round(float(cross_entropy(logits, y).data), 2))` },
  ],
  traps: ["Every position gives a prediction in training. When you generate text, you only need the last one.", "Start with small random weights. If all of them are 0, every part gets the same gradient and the model can't learn anything useful."],
  quiz: [
    { q: "The input has the shape (32, 16). What is the shape of the output with 27 tokens in the vocabulary?", o: ["(32, 27)", "(32, 16, 27)", "(16, 27)"], a: 1, w: "There's one score per token of the vocabulary, for every position of every text." },
    { q: "Where does the model find out in which order the tokens come?", o: ["From the position embeddings", "From the feed-forward layer", "From softmax"], a: 0, w: "They're added at the very start. The mask also gives a hint, but it can't tell two earlier tokens apart." }],
  ex: { p: "Write ~count_params(vocab, block, dim, layers)~ for the class in the example. Go through ~__init__~ and add up the size of every table, then check it against the number the example printed.",
    starter: String.raw`def count_params(vocab, block, dim, layers):
    return 0`,
    hint: "Each layer has ~qkv~ with 3 dim², ~out~ with dim², ~up~ and ~down~ with 4 dim² each, and ~bias~ with 4 dim.",
    tests: [["count_params(27, 16, 32, 2)", "27072"], ["count_params(27, 16, 32, 0)", "2240"], ["count_params(100, 64, 64, 4)", "214528"]],
    sol: String.raw`def count_params(vocab, block, dim, layers):
    per_layer = 12 * dim * dim + 4 * dim
    return 2 * vocab * dim + block * dim + layers * per_layer` },
  do: [
    { id: "gpt2-params", t: "Count GPT-2", d: "Hard", p: "GPT-2 is a bit different. The last table is the token embedding used again, so it doesn't count twice. All tables inside the blocks have biases, one per output number. There are two layer norms per block and one at the end, each with a scale and a shift of ~dim~ numbers. Write ~gpt2_params(vocab, block, dim, layers)~. The smallest GPT-2 has 124,439,808 parameters.",
      starter: "def gpt2_params(vocab, block, dim, layers):\n    return 0", hint: "Biases per block: 3 dim for qkv, dim for out, 4 dim for up and dim for down. The norms add 4 dim per block and 2 dim at the end.",
      tests: [["gpt2_params(50257, 1024, 768, 12)", "124439808"], ["gpt2_params(50257, 1024, 1600, 48)", "1557611200"]],
      sol: "def gpt2_params(vocab, block, dim, layers):\n    tables = 12 * dim * dim\n    biases = (3 + 1 + 4 + 1) * dim\n    norms = 4 * dim\n    return vocab * dim + block * dim + layers * (tables + biases + norms) + 2 * dim" },
    { id: "last-guess", t: "Read the last guess", d: "Easy", p: "Write ~next_tokens(logits)~. ~logits~ is a NumPy array of shape ~(B, T, vocab)~. Return a list with the most likely next token for each text in the batch.",
      starter: "import numpy as np\n\ndef next_tokens(logits):\n    return []", hint: "~logits[:, -1]~ takes the last position of every text, and ~argmax~ finds the highest score.",
      tests: [["next_tokens(np.array([[[9, 0, 0], [0, 1, 5]], [[0, 9, 0], [3, 2, 1]]]))", "[2, 0]"], ["next_tokens(np.array([[[1.0, 4.0]]]))", "[1]"]],
      sol: "import numpy as np\n\ndef next_tokens(logits):\n    return logits[:, -1].argmax(axis=-1).tolist()" },
  ] });
{
  // the class is written once, in HELPERS, and shown in this lesson
  const l = LESSONS[LESSONS.length - 1];
  l.code[0].c = l.code[0].c.replace("@GPT@", () => HELPERS.gpt.code.replace(/\s+# (talk|think)$/gm, "   # $1"));
}
