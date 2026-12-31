lesson({ id: "looking-back", stage: 3, title: "Looking back",
  about: "Letting every position use all the tokens before it, starting with a plain average.", mins: 20,
  body: `The last model had a fixed window of three letters. You'd like every position to use everything that came before it, however much that is.

The simplest way to combine a changing number of earlier tokens is to average their embeddings. Position 1 only has itself, position 2 averages two rows, position 3 averages three, and so on. The order gets lost, but it's a start.

You can do this with one matrix multiplication. Make a square table where row 1 is 1, 0, 0, row 2 is ½, ½, 0, and row 3 is ⅓, ⅓, ⅓. Multiply it with the embeddings and each row of the result is the average you want. The table says how much each position takes from each other position.

The zeros in the upper right matter a lot. They stop a position from looking at tokens that come later. During training the whole text is there, so without the zeros the model could simply read the answer. This is the *causal mask*.

There's a second way to get the same table, and it's the one real models use. Start with a table of zeros, put minus infinity in the places that aren't allowed, and run softmax on each row. Minus infinity turns into 0 and the rest share equally. The useful part is that the scores don't have to be zeros. If they were different, some tokens would count more than others, and choosing those scores is what attention does.`,
  code: [
    { t: "Three ways to the same averages", c: String.raw`import numpy as np

x = np.array([[2.0, 0.0],                # 4 tokens, 2 numbers each
              [4.0, 2.0],
              [0.0, 4.0],
              [2.0, 2.0]])
T = len(x)

# 1. a loop
slow = np.array([x[:i + 1].mean(axis=0) for i in range(T)])

# 2. a table of weights
weights = np.tril(np.ones((T, T)))
weights = weights / weights.sum(axis=1, keepdims=True)

# 3. softmax over scores, with the future hidden
scores = np.zeros((T, T))
scores[np.triu_indices(T, k=1)] = -np.inf
e = np.exp(scores)
soft = e / e.sum(axis=1, keepdims=True)

print(weights.round(2))
print(np.allclose(slow, weights @ x), np.allclose(slow, soft @ x))
print(weights @ x)` },
  ],
  traps: ["If the training loss drops to almost 0 very quickly, check the mask first. The model is probably seeing the future.", "Put minus infinity in before softmax. Setting the weights to 0 afterwards leaves rows that no longer add up to 1."],
  quiz: [
    { q: "In the table of weights, what does row 3, column 1 say?", o: ["How much token 3 takes from token 1", "How much token 1 takes from token 3", "How similar the two are"], a: 0, w: "Rows are the positions that collect, columns are the ones they collect from." }],
  ex: { p: "Write ~causal_average(x)~ for a list of numbers. Return a list where each place holds the average of the numbers up to and including it. Do it in one pass, without adding everything up again each time.",
    starter: String.raw`def causal_average(x):
    return x`,
    hint: "Keep a running total and divide by ~i + 1~.",
    tests: [["causal_average([4, 2, 6])", "[4.0, 3.0, 4.0]"], ["causal_average([5])", "[5.0]"], ["causal_average([])", "[]"]],
    sol: String.raw`def causal_average(x):
    out, total = [], 0
    for i, v in enumerate(x):
        total += v
        out.append(total / (i + 1))
    return out` },
  do: [
    { id: "causal-mask", t: "Build the mask", d: "Easy", p: "Write ~mask(n)~. Return a list of ~n~ rows with ~n~ entries, where an entry is ~True~ if that row may look at that column.",
      starter: "def mask(n):\n    return []", hint: "Row ~i~ may look at column ~j~ if ~j <= i~.",
      tests: [["mask(3)", "[[True, False, False], [True, True, False], [True, True, True]]"], ["mask(1)", "[[True]]"]],
      sol: "def mask(n):\n    return [[j <= i for j in range(n)] for i in range(n)]" },
    { id: "masked-weights", t: "Scores to causal weights", d: "Medium", p: "Write ~causal_weights(scores)~ for a square NumPy table. Hide the future and run softmax on each row.",
      starter: "import numpy as np\n\ndef causal_weights(scores):\n    return scores", hint: "~np.where(np.tril(np.ones((T, T))) == 1, scores, -np.inf)~ hides the future.",
      tests: [["causal_weights(np.zeros((2, 2)))", "[[1.0, 0.0], [0.5, 0.5]]"], ["causal_weights(np.array([[9.0, 9.0], [np.log(3.0), 0.0]]))", "[[1.0, 0.0], [0.75, 0.25]]"]],
      sol: "import numpy as np\n\ndef causal_weights(scores):\n    T = len(scores)\n    s = np.where(np.tril(np.ones((T, T))) == 1, scores, -np.inf)\n    e = np.exp(s - s.max(axis=1, keepdims=True))\n    return e / e.sum(axis=1, keepdims=True)" },
  ] });

lesson({ id: "attention", stage: 3, title: "Attention",
  about: "Each token asks a question, and the earlier tokens that fit it best get the most weight.", mins: 45, viz: "attention",
  body: `A plain average treats all earlier tokens the same. But in "the cat that chased the dog was tired", the word "was" needs the cat and not the dog. Each token should be able to choose.

With *attention*, every token makes three lists of numbers from its embedding, using three tables of weights:
- The *query* says what this token is looking for
- The *key* says what this token has to offer
- The *value* is what it passes on if somebody picks it

To see how well token 5 fits with token 2, take the query of 5 and the key of 2, multiply them pair by pair and add up. A high number means a good match. Do this for all pairs and you have a square table of scores, which is just ~Q @ K.T~. Hide the future, run softmax on each row, and use the result as weights for an average of the values. So it's the last lesson again, but with scores the model works out itself.

Nobody tells the model what to look for. The three tables start out random, and training shapes them so that the matches help to predict the next token.

There's one more detail. With long queries and keys the scores get large, and softmax then puts nearly everything on one token, which leaves hardly any gradient for the others. Dividing the scores by the square root of the key length keeps them in a good range.

The whole thing is Q times K, divided, masked, softmax, times V. It was introduced in this form in the 2017 paper "Attention Is All You Need", and it's the core of every GPT.`,
  code: [
    { t: "One attention head", c: String.raw`import numpy as np
rng = np.random.default_rng(4)

T, dim, size = 5, 8, 4                   # 5 tokens, 8 numbers each, head size 4
x = rng.normal(size=(T, dim))

Wq = rng.normal(0, 0.4, (dim, size))        # these three would be trained
Wk = rng.normal(0, 0.4, (dim, size))
Wv = rng.normal(0, 0.4, (dim, size))

Q, K, V = x @ Wq, x @ Wk, x @ Wv

scores = Q @ K.T / np.sqrt(size)                     # how well does each pair fit?
allowed = np.tril(np.ones((T, T), dtype=bool))
scores = np.where(allowed, scores, -np.inf)          # hide the future

e = np.exp(scores - scores.max(axis=-1, keepdims=True))
weights = e / e.sum(axis=-1, keepdims=True)          # each row adds up to 1

out = weights @ V                                    # mix the values

print(weights.round(2))
print("in", x.shape, " out", out.shape)` },
  ],
  traps: ["Softmax goes along the last axis, so that each token's weights add up to 1.", "The number of scores grows with the square of the length. Twice as much text means four times as many scores.", "Attention only moves information between positions. The thinking about it happens in the feed-forward layer of the next stage."],
  quiz: [
    { q: "Token 4 looks for matches. Which numbers are compared?", o: ["The query of token 4 with the keys of tokens 1 to 4", "The key of token 4 with all queries", "The values of all tokens"], a: 0, w: "The asking token uses its query, and it may look at itself and everything before it." },
    { q: "Why are the scores divided by the square root of the key length?", o: ["To make them add up to 1", "So softmax doesn't put everything on one token", "To hide the future"], a: 1, w: "Large scores make softmax nearly all-or-nothing, and then learning almost stops." }],
  ex: { p: "Write ~attention(Q, K, V)~ for NumPy tables with one row per token. Include the division, the causal mask and softmax, and return the mixed values.",
    starter: String.raw`import numpy as np

def attention(Q, K, V):
    T, size = Q.shape
    scores = Q @ K.T
    # divide, hide the future, softmax, mix the values
    return V`,
    hint: "Follow the example line by line. ~np.sqrt(size)~ is the divisor.",
    tests: [["attention(np.zeros((3, 2)), np.zeros((3, 2)), np.array([[3.0], [6.0], [0.0]]))", "[[3.0], [4.5], [3.0]]"], ["attention(np.array([[0.0], [50.0]]), np.array([[1.0], [0.0]]), np.array([[7.0, 1.0], [2.0, 2.0]]))", "[[7.0, 1.0], [7.0, 1.0]]"], ["attention(np.full((2, 4), 0.5), np.array([[1.0] * 4, [0.0] * 4]), np.array([[1.0], [0.0]]))", "[[1.0], [0.7310586]]"]],
    sol: String.raw`import numpy as np

def attention(Q, K, V):
    T, size = Q.shape
    scores = Q @ K.T / np.sqrt(size)
    allowed = np.tril(np.ones((T, T), dtype=bool))
    scores = np.where(allowed, scores, -np.inf)
    e = np.exp(scores - scores.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True) @ V` },
  do: [
    { id: "one-query", t: "One token looks back", d: "Medium", p: "Write ~look(q, keys, values)~ with plain Python. ~q~ is one query, ~keys~ is a list of keys, and ~values~ holds one number per key. Return the weighted average of the values. Divide the scores by the square root of ~len(q)~.",
      starter: "import math\n\ndef look(q, keys, values):\n    return 0.0", hint: "Scores first, then softmax, then the sum of weight × value.",
      tests: [["look([0, 0], [[1, 2], [3, 4]], [10, 20])", "15.0"], ["look([1], [[0], [math.log(3)]], [0, 1])", "0.75"], ["look([100, 0], [[1, 0], [0, 1]], [5, 9])", "5.0"]],
      sol: "import math\n\ndef look(q, keys, values):\n    scores = [sum(a * b for a, b in zip(q, k)) / math.sqrt(len(q)) for k in keys]\n    top = max(scores)\n    e = [math.exp(s - top) for s in scores]\n    return sum(w * v for w, v in zip(e, values)) / sum(e)" },
    { id: "most-attended", t: "Who gets looked at most?", d: "Easy", p: "Write ~favourites(weights, tokens)~. ~weights~ is a table of attention weights. For each row, return the token with the highest weight, as a list.",
      starter: "def favourites(weights, tokens):\n    return tokens", hint: "~max(range(len(row)), key=lambda j: row[j])~ gives the position of the largest number in a row.",
      tests: [["favourites([[1, 0, 0], [0.8, 0.2, 0], [0.1, 0.7, 0.2]], ['the', 'cat', 'sat'])", "['the', 'the', 'cat']"], ["favourites([[1.0]], ['a'])", "['a']"]],
      sol: "def favourites(weights, tokens):\n    return [tokens[max(range(len(row)), key=lambda j: row[j])] for row in weights]" },
  ] });

lesson({ id: "many-heads", stage: 3, title: "Many heads",
  about: "Running several small attentions side by side, so a token can look for different things.", mins: 25,
  body: `One attention head gives each token one set of weights. But a token often needs several things at once, such as the subject of the sentence, the word right before it, and whether a quote is still open. So you run a few heads next to each other, each with its own queries, keys and values. This is *multi-head attention*.

To keep the amount of work the same, you split the numbers between the heads. With 32 numbers per token and 4 heads, each head works with 8. At the end you put the four results side by side, which gives 32 again, and send them through one more table of weights that mixes them.

In code you don't loop over the heads. You add one more axis and let NumPy do all of them at once. A shape of ~(T, 32)~ becomes ~(T, 4, 8)~, and then you swap two axes to get ~(4, T, 8)~. That reads as 4 heads, each with a table for T tokens. Matrix multiplication always works on the last two axes, so the code from the last lesson hardly changes.

People have looked at what the heads in trained models do. Some always look at the token before, some find the matching bracket, and some copy what came after the same word earlier in the text. Many others don't do anything you could easily describe.`,
  code: [
    { t: "Split, attend, join", c: String.raw`import numpy as np
rng = np.random.default_rng(0)

T, dim, heads = 5, 32, 4
size = dim // heads                                   # 8 numbers per head
x = rng.normal(size=(T, dim))
Wq, Wk, Wv, Wo = [rng.normal(0, 0.2, (dim, dim)) for _ in range(4)]

def split(t):                                         # (T, 32) -> (4, T, 8)
    return t.reshape(T, heads, size).transpose(1, 0, 2)

Q, K, V = split(x @ Wq), split(x @ Wk), split(x @ Wv)

scores = Q @ K.transpose(0, 2, 1) / np.sqrt(size)     # (4, T, T)
scores = np.where(np.tril(np.ones((T, T))) == 1, scores, -np.inf)
e = np.exp(scores - scores.max(-1, keepdims=True))
weights = e / e.sum(-1, keepdims=True)

out = weights @ V                                     # (4, T, 8)
out = out.transpose(1, 0, 2).reshape(T, dim) @ Wo     # back to (T, 32), then mix

print("split", Q.shape, " scores", scores.shape, " out", out.shape)
print("what the last token looks at, one row per head:")
print(weights[:, -1].round(2))` },
  ],
  traps: ["The number of heads has to divide the embedding size without a remainder.", "~reshape~ and ~transpose~ aren't the same thing. If you reshape straight to ~(4, T, 8)~ the shape looks right, but the numbers of different tokens get mixed up."],
  quiz: [
    { q: "The embedding size is 768 and there are 12 heads. How big is each head?", o: ["768", "64", "12"], a: 1, w: "768 / 12 = 64. These are the numbers of the smallest GPT-2." },
    { q: "Does going from 1 head to 4 heads make this layer four times as big?", o: ["Yes", "No, the heads share the same number of weights"], a: 1, w: "The tables stay at 32 × 32. They're only divided up differently." }],
  ex: { p: "Write ~split_heads(x, heads)~. It turns a table of shape ~(T, dim)~ into ~(heads, T, dim // heads)~, so that each head gets its own part of every token.",
    starter: String.raw`import numpy as np

def split_heads(x, heads):
    return x`,
    hint: "Reshape to ~(T, heads, size)~ first, then ~.transpose(1, 0, 2)~.",
    tests: [["split_heads(np.arange(8).reshape(2, 4), 2)", "[[[0, 1], [4, 5]], [[2, 3], [6, 7]]]"], ["split_heads(np.zeros((5, 12)), 3).shape", "(3, 5, 4)"], ["split_heads(np.arange(3).reshape(1, 3), 1)", "[[[0, 1, 2]]]"]],
    sol: String.raw`import numpy as np

def split_heads(x, heads):
    T, dim = x.shape
    return x.reshape(T, heads, dim // heads).transpose(1, 0, 2)` },
  do: [
    { id: "join-heads", t: "Join the heads again", d: "Easy", p: "Write ~join_heads(x)~, which undoes the split. It turns ~(heads, T, size)~ into ~(T, heads * size)~.",
      starter: "import numpy as np\n\ndef join_heads(x):\n    return x", hint: "Swap the first two axes, then reshape.",
      tests: [["join_heads(np.array([[[0, 1], [4, 5]], [[2, 3], [6, 7]]]))", "[[0, 1, 2, 3], [4, 5, 6, 7]]"], ["join_heads(np.zeros((3, 5, 4))).shape", "(5, 12)"]],
      sol: "import numpy as np\n\ndef join_heads(x):\n    heads, T, size = x.shape\n    return x.transpose(1, 0, 2).reshape(T, heads * size)" },
    { id: "score-memory", t: "How much memory do the scores need?", d: "Easy", p: "Write ~score_bytes(batch, heads, length)~. Every head has a square table of scores for every text in the batch, and each score takes 4 bytes. Return the number of bytes for one layer.",
      starter: "def score_bytes(batch, heads, length):\n    return 0", hint: "The table has ~length * length~ scores.",
      tests: [["score_bytes(1, 1, 10)", "400"], ["score_bytes(8, 12, 1024)", "402653184"], ["score_bytes(8, 12, 2048) // score_bytes(8, 12, 1024)", "4"]],
      sol: "def score_bytes(batch, heads, length):\n    return batch * heads * length * length * 4" },
  ] });

lesson({ id: "word-order", stage: 3, title: "Word order",
  about: "Attention doesn't see the order of the tokens, so you have to add it.", mins: 25, viz: "rope",
  body: `Attention compares queries with keys, and nothing in that says where a token stands. If you shuffle the earlier tokens, the last one gets exactly the same result. So in "dog bites man today" and "man bites dog today", the word "today" would get the same information, and that won't do.

The easiest fix is a second embedding table, with one row per position. Position 0 has its list of numbers, position 1 has another, and you add it to the embedding of the token. The model learns these rows like all its other weights. GPT-2 does it this way, and so will your GPT. The disadvantage is that the table has a last row, so the model can't handle a text longer than that.

The original transformer used fixed waves of different speeds instead of learned rows. A bit like the hands of a clock, the fast ones tell nearby positions apart and the slow ones say roughly where you are.

Most newer models, such as Llama and Qwen, use *rotary embeddings*, or RoPE. They leave the embeddings alone and turn each query and key by an angle that grows with the position. When you compare two of them, only the difference between the angles matters, so the score depends on how far apart the tokens are and not on where they stand in the text.`,
  code: [
    { t: "The problem, and the simple fix", c: String.raw`import numpy as np
rng = np.random.default_rng(1)

words = {"dog": 0, "bites": 1, "man": 2, "today": 3}
tok = rng.normal(size=(4, 8))
pos = rng.normal(size=(10, 8))             # one row per position

def last_token_sees(x):                    # attention for the last token only
    scores = x @ x[-1] / np.sqrt(8)
    w = np.exp(scores - scores.max())
    return w / w.sum() @ x

a = [words[w] for w in "dog bites man today".split()]
b = [words[w] for w in "man bites dog today".split()]

same = np.allclose(last_token_sees(tok[a]), last_token_sees(tok[b]))
print("without positions, same result?", same)

xa, xb = tok[a] + pos[:4], tok[b] + pos[:4]
print("with positions, same result?   ", np.allclose(last_token_sees(xa), last_token_sees(xb)))` },
  ],
  traps: ["Positions are added to the embedding, not put next to it. Both need the same length.", "With a learned table you can't use a longer text than in training, because there are no rows for those positions."],
  quiz: [
    { q: "What would a GPT without position information do worst?", o: ["Tell apart sentences with the same words in another order", "Learn which words are common", "Stop at the right place"], a: 0, w: "It would see a bag of words and not a sentence." },
    { q: "With RoPE, what does the score of two tokens depend on besides their content?", o: ["The position of the first one", "The distance between them", "The length of the text"], a: 1, w: "Both are turned, so only the difference between the angles is left." }],
  ex: { p: "Write ~embed(ids, tok, pos)~. ~tok~ and ~pos~ are NumPy tables with one row per token and one row per position. Return the input for the first block, which is the token row plus the position row for each place in ~ids~.",
    starter: String.raw`import numpy as np

def embed(ids, tok, pos):
    return tok[ids]`,
    hint: "The positions are 0, 1, 2 and so on, so you need the first ~len(ids)~ rows of ~pos~.",
    tests: [["embed([1, 1], np.array([[0.0, 0.0], [5.0, 6.0]]), np.array([[1.0, 0.0], [0.0, 1.0], [9.0, 9.0]]))", "[[6.0, 6.0], [5.0, 7.0]]"], ["embed([0], np.array([[2.0]]), np.array([[3.0], [4.0]]))", "[[5.0]]"]],
    sol: String.raw`import numpy as np

def embed(ids, tok, pos):
    return tok[ids] + pos[:len(ids)]` },
  do: [
    { id: "sinusoids", t: "Positions as waves", d: "Medium", p: "Write ~waves(p, dim)~, the fixed position list from the original transformer. For i = 0, 2, 4 and so on, the angle is ~p / 10000 ** (i / dim)~. Place i of the list is the sine of that angle, and place i + 1 is the cosine.",
      starter: "import math\n\ndef waves(p, dim):\n    return [0.0] * dim", hint: "Loop with ~range(0, dim, 2)~ and append two numbers each time.",
      tests: [["waves(0, 4)", "[0.0, 1.0, 0.0, 1.0]"], ["waves(1, 4)", "[0.8414710, 0.5403023, 0.0099998, 0.99995]"], ["len(waves(7, 10))", "10"]],
      sol: "import math\n\ndef waves(p, dim):\n    out = []\n    for i in range(0, dim, 2):\n        angle = p / 10000 ** (i / dim)\n        out += [math.sin(angle), math.cos(angle)]\n    return out" },
    { id: "rotate-pair", t: "Turn a pair of numbers", d: "Medium", p: "RoPE takes the numbers of a query two at a time and turns each pair (x, y) by an angle. The new pair is (x cos a - y sin a, x sin a + y cos a). Write ~score(q, pq, k, pk, speed)~. Turn ~q~ by ~pq * speed~ and ~k~ by ~pk * speed~, and return their dot product.",
      starter: "import math\n\ndef score(q, pq, k, pk, speed):\n    return 0.0", hint: "Write a helper ~turn(pair, angle)~ and use it twice.",
      tests: [["score((1, 0), 0, (1, 0), 0, 0.5)", "1.0"], ["score((1, 2), 3, (0.5, 1), 5, 0.1)", "2.4501664"], ["score((1, 2), 103, (0.5, 1), 105, 0.1)", "2.4501664"]],
      sol: "import math\n\ndef turn(pair, a):\n    x, y = pair\n    return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)\n\ndef score(q, pq, k, pk, speed):\n    a, b = turn(q, pq * speed), turn(k, pk * speed)\n    return a[0] * b[0] + a[1] * b[1]" },
  ] });
