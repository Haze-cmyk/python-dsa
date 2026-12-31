lesson({ id: "bigram", stage: 1, title: "Count what comes next",
  about: "Your first real language model, made by counting pairs of letters.", mins: 25, viz: "bigram",
  body: `Before any neural network, try the most direct idea. Go through the training text and count how often each letter is followed by each other letter. After an "a", which letter came next, and how many times?

A pair of neighbours is called a *bigram*, so this is a bigram model. The counts fit in a table with one row per letter. If you divide a row by its sum, you get the probabilities for the next letter, and with those you can run the loop from the first lesson.

The results look a bit like names, but not good ones. The model only knows the last letter, so it can't tell whether it has written two letters or ten, and it has no idea what the name started with.

Looking further back with the same method doesn't scale. For two letters of context you need 27 × 27 rows, for three you need nearly 20,000, and most of them would stay empty because no name contains that combination. A neural network gets around this by learning what different contexts have in common. The bigram model is still useful as a score to beat.`,
  code: [
    { t: "Count, then make up names", pre: "names", c: String.raw`import random
random.seed(3)

counts = {}
for name in names:
    word = "." + name + "."                    # a dot marks start and end
    for a, b in zip(word, word[1:]):
        row = counts.setdefault(a, {})
        row[b] = row.get(b, 0) + 1

top = sorted(counts["c"].items(), key=lambda p: -p[1])
print("after c:", top[:3])

for _ in range(8):
    out, ch = "", "."
    while True:
        row = counts[ch]
        ch = random.choices(list(row), row.values())[0]
        if ch == ".":
            break
        out += ch
    print(out)` },
  ],
  traps: ["Don't forget the start and end marks. Without them the model can't know how names begin, or when to stop.", "A pair that never appeared gets probability 0, so the model calls it impossible. Adding 1 to every count fixes that."],
  quiz: [
    { q: "Why does the bigram model sometimes write a name with 15 letters?", o: ["It only sees the last letter, so it doesn't know how long the name is", "The training names are that long", "The random numbers are bad"], a: 0, w: "At every step the chance to stop depends only on the last letter." }],
  ex: { p: "Write ~count_pairs(words)~. It returns a dictionary from a pair of letters, such as ~('a', 'n')~, to how often it appears. Put a ~.~ at the start and end of every word.",
    starter: String.raw`def count_pairs(words):
    counts = {}
    return counts`,
    hint: "~zip(w, w[1:])~ gives you all pairs of neighbours in ~w~, already as tuples.",
    tests: [["count_pairs(['ann'])", "{('.', 'a'): 1, ('a', 'n'): 1, ('n', 'n'): 1, ('n', '.'): 1}"], ["count_pairs(['a', 'a'])", "{('.', 'a'): 2, ('a', '.'): 2}"], ["count_pairs([])", "{}"]],
    sol: String.raw`def count_pairs(words):
    counts = {}
    for word in words:
        w = "." + word + "."
        for pair in zip(w, w[1:]):
            counts[pair] = counts.get(pair, 0) + 1
    return counts` },
  do: [
    { id: "row-to-probs", t: "Counts to probabilities", d: "Easy", p: "Write ~to_probs(row)~. It gets a list of counts and returns a list of probabilities that add up to 1. If all counts are 0, every token should be equally likely.",
      starter: "def to_probs(row):\n    return row", hint: "Divide each count by the sum. Handle a sum of 0 on its own.",
      tests: [["to_probs([3, 1, 0])", "[0.75, 0.25, 0.0]"], ["to_probs([0, 0, 0, 0])", "[0.25, 0.25, 0.25, 0.25]"], ["to_probs([5])", "[1.0]"]],
      sol: "def to_probs(row):\n    total = sum(row)\n    if total == 0:\n        return [1 / len(row)] * len(row)\n    return [n / total for n in row]" },
    { id: "smoothing", t: "Nothing is impossible", d: "Easy", p: "Write ~smooth(row, k)~. Add ~k~ to every count before you turn the row into probabilities. This is called smoothing.",
      starter: "def smooth(row, k):\n    return row", hint: "The new total is ~sum(row) + k * len(row)~.",
      tests: [["smooth([3, 0], 1)", "[0.8, 0.2]"], ["smooth([0, 0], 1)", "[0.5, 0.5]"], ["smooth([8, 0, 0, 0], 2)", "[0.625, 0.125, 0.125, 0.125]"]],
      sol: "def smooth(row, k):\n    total = sum(row) + k * len(row)\n    return [(n + k) / total for n in row]" },
  ] });

lesson({ id: "softmax", stage: 1, title: "Softmax",
  about: "Turning any list of scores into probabilities.", mins: 20, viz: "softmax",
  body: `Counts are easy to turn into probabilities, but a neural network doesn't count. It gives you one score per token, and the scores can be anything, such as 2.1, -0.3 or 14. They're called *logits*. You need a way to turn them into numbers between 0 and 1 that add up to 1.

*Softmax* does it in two steps. First it raises e, which is about 2.718, to the power of each score. That makes every number positive and keeps the order. Then it divides each one by the total.

Only the differences between scores matter. Scores of 1, 2, 3 give exactly the same probabilities as 101, 102, 103. A lead of 1 makes a token about 2.7 times as likely, and a lead of 2 about 7.4 times.

With large scores e to the power of x gets too big for the computer. Because only differences matter, you can subtract the largest score from all of them first, and then the biggest power is e to the 0, which is 1.

There's also a setting called *temperature*. The scores are divided by the temperature before softmax, so a low one makes the favourite win more often and a high one evens things out. You'll use it when you generate text.`,
  code: [
    { t: "Softmax step by step", c: String.raw`import math

scores = [2.0, 1.0, 0.1]

powers = [math.exp(s) for s in scores]
total = sum(powers)
probs = [p / total for p in powers]

print([round(p, 2) for p in powers])
print([round(p, 3) for p in probs], "sum:", round(sum(probs), 3))` },
    { t: "Why you subtract the largest score", c: String.raw`import math

scores = [1000.0, 999.0]

try:
    print(math.exp(scores[0]))
except OverflowError:
    print("e to the power of 1000 is too big")

top = max(scores)
powers = [math.exp(s - top) for s in scores]
print([round(p / sum(powers), 3) for p in powers])` },
  ],
  traps: ["Softmax works on one row at a time. With a table of scores, make sure you add up along the tokens and not along the batch.", "Don't apply softmax twice. Many loss functions, such as PyTorch's ~cross_entropy~, want the raw scores."],
  quiz: [
    { q: "You add 5 to every score. What happens to the probabilities?", o: ["They all grow", "Nothing", "The largest one grows"], a: 1, w: "Every power is multiplied by the same number, and dividing by the total cancels it." },
    { q: "Can softmax give a token a probability of exactly 0?", o: ["Yes, for negative scores", "No, only very close to 0", "Yes, for the lowest score"], a: 1, w: "e to any power is above 0. To rule a token out, you set its score to minus infinity." }],
  ex: { p: "Write ~softmax(scores)~ for a list of numbers. It must also work for very large scores.",
    starter: String.raw`import math

def softmax(scores):
    return scores`,
    hint: "Subtract ~max(scores)~ inside ~math.exp~, then divide by the sum.",
    tests: [["softmax([0, 0])", "[0.5, 0.5]"], ["softmax([1.0, 2.0, 3.0])", "[0.0900306, 0.2447285, 0.6652410]"], ["softmax([1000, 1000, 1000, 1000])", "[0.25, 0.25, 0.25, 0.25]"], ["sum(softmax([3, -2, 0.5]))", "1.0"]],
    sol: String.raw`import math

def softmax(scores):
    top = max(scores)
    powers = [math.exp(s - top) for s in scores]
    total = sum(powers)
    return [p / total for p in powers]` },
  do: [
    { id: "from-probs", t: "Go backwards", d: "Medium", p: "Write ~to_scores(probs)~. It returns scores that give exactly these probabilities after softmax. Many answers are possible, so return the one where the largest score is 0.",
      starter: "import math\n\ndef to_scores(probs):\n    return probs", hint: "The logarithm undoes e to the power of x. Then subtract the largest result from all of them.",
      tests: [["to_scores([0.5, 0.5])", "[0.0, 0.0]"], ["to_scores([0.8, 0.2])", "[0.0, -1.3862944]"], ["to_scores([0.1, 0.6, 0.3])", "[-1.7917595, 0.0, -0.6931472]"]],
      sol: "import math\n\ndef to_scores(probs):\n    logs = [math.log(p) for p in probs]\n    top = max(logs)\n    return [x - top for x in logs]" },
    { id: "banned-token", t: "Ban some tokens", d: "Medium", p: "Write ~softmax_without(scores, banned)~. Tokens whose positions are in the set ~banned~ get probability 0, and the others share all of it as usual.",
      starter: "import math\n\ndef softmax_without(scores, banned):\n    return scores", hint: "Work out the largest score among the allowed ones only. Use 0 as the power for a banned token.",
      tests: [["softmax_without([1, 1, 1], {1})", "[0.5, 0.0, 0.5]"], ["softmax_without([9, 2, 2], {0})", "[0.0, 0.5, 0.5]"], ["softmax_without([4, 7], {1})", "[1.0, 0.0]"]],
      sol: "import math\n\ndef softmax_without(scores, banned):\n    top = max(s for i, s in enumerate(scores) if i not in banned)\n    powers = [0.0 if i in banned else math.exp(s - top) for i, s in enumerate(scores)]\n    return [p / sum(powers) for p in powers]" },
  ] });

lesson({ id: "loss", stage: 1, title: "Measuring the mistakes",
  about: "One number that says how wrong the model's guesses are.", mins: 20, viz: "loss",
  body: `To improve a model you need to measure it. You know which token really came next, so look at the probability the model gave to that token. The closer it is to 1, the better.

Take the logarithm of that probability and put a minus in front. If the model gave the right token 100%, the result is 0. At 50% it's 0.69, at 10% it's 2.3, and at 1% it's 4.6. It keeps growing without an upper limit, so a model that's sure and wrong gets punished hard.

The average of this over many tokens is the *loss*, and this kind is called *cross-entropy*. All of training is an attempt to make this number smaller.

There's an easy way to check your code. A new model knows nothing, so it should give every token the same chance. With 27 tokens each one gets 1/27, and the loss should be close to ln(27), which is 3.3. If your first loss is much higher, something is wrong at the start.

The bigram model from before gets to about 2.5 on the names. That's the number your GPT has to beat.`,
  code: [
    { t: "Loss for a few guesses", c: String.raw`import math

for p in [0.9, 0.5, 0.1, 0.01]:
    print(f"gave the right token {p:<5} loss {-math.log(p):.2f}")

print("knowing nothing, 27 tokens:", round(math.log(27), 2))` },
    { t: "The score of the bigram model", pre: "names", c: String.raw`import math

text = "\n".join(names) + "\n"
cut = int(len(text) * 0.9)
train, val = text[:cut], text[cut:]
chars = sorted(set(text))

counts = {a: {b: 1 for b in chars} for a in chars}    # start at 1, so nothing is impossible
for a, b in zip(train, train[1:]):
    counts[a][b] += 1

def average_loss(text):
    total = 0
    for a, b in zip(text, text[1:]):
        p = counts[a][b] / sum(counts[a].values())
        total += -math.log(p)
    return total / (len(text) - 1)

print("training text  ", round(average_loss(train), 3))
print("validation text", round(average_loss(val), 3))` },
  ],
  traps: ["Average over tokens, not over sentences, or long and short texts can't be compared.", "You can't compare the loss of two models with different tokenizers. Longer tokens are harder to guess, but there are fewer of them."],
  quiz: [
    { q: "The model gives the right token a probability of 0.01. What is the loss for this token?", o: ["0.01", "0.99", "about 4.6"], a: 2, w: "-ln(0.01) is 4.6." },
    { q: "A new model with 1,000 tokens has a loss of 6.9. Is that a problem?", o: ["Yes, it should be near 0", "No, ln(1000) is 6.9", "Yes, it should be 3.3"], a: 1, w: "This is what you get if every token is equally likely, so it's a normal start." }],
  ex: { p: "Write ~cross_entropy(probs, targets)~. ~probs~ has one list of probabilities per position, and ~targets~ has the number of the right token for each position. Return the average loss.",
    starter: String.raw`import math

def cross_entropy(probs, targets):
    return 0.0`,
    hint: "~zip(probs, targets)~ walks through both. The probability you need is ~row[t]~.",
    tests: [["cross_entropy([[0.5, 0.5]], [0])", "math.log(2)"], ["cross_entropy([[0.9, 0.1], [0.2, 0.8]], [0, 1])", "0.1642520"], ["cross_entropy([[0.25, 0.25, 0.25, 0.25]] * 3, [0, 3, 1])", "math.log(4)"]],
    sol: String.raw`import math

def cross_entropy(probs, targets):
    total = 0
    for row, t in zip(probs, targets):
        total += -math.log(row[t])
    return total / len(targets)` },
  do: [
    { id: "perplexity", t: "Perplexity", d: "Easy", p: "Papers often report perplexity, which is e to the power of the loss. It tells you between how many equally likely tokens the model is choosing. Write ~perplexity(probs)~, where ~probs~ holds the probability given to the right token at each step.",
      starter: "import math\n\ndef perplexity(probs):\n    return 0.0", hint: "Work out the average of ~-math.log(p)~ first.",
      tests: [["perplexity([0.25, 0.25])", "4.0"], ["perplexity([1.0])", "1.0"], ["perplexity([0.5, 0.125])", "4.0"]],
      sol: "import math\n\ndef perplexity(probs):\n    loss = sum(-math.log(p) for p in probs) / len(probs)\n    return math.exp(loss)" },
    { id: "loss-from-scores", t: "Loss straight from scores", d: "Medium", p: "If a probability is rounded to 0, its logarithm crashes. Write ~loss(scores, target)~, which avoids that by never working out the probability. With m as the largest score, the loss is ln(sum of e^(s - m)) - (scores[target] - m).",
      starter: "import math\n\ndef loss(scores, target):\n    return 0.0", hint: "Write the formula down as it is. ~m = max(scores)~.",
      tests: [["loss([0, 0], 1)", "math.log(2)"], ["loss([1000, 0], 1)", "1000.0"], ["loss([2.0, 1.0, 0.1], 0)", "0.4170300"]],
      sol: "import math\n\ndef loss(scores, target):\n    m = max(scores)\n    return math.log(sum(math.exp(s - m) for s in scores)) - (scores[target] - m)" },
  ] });

lesson({ id: "sampling", stage: 1, title: "Picking a token",
  about: "Temperature, top-k and top-p, the settings that decide how adventurous the text is.", mins: 20,
  body: `The model gives you probabilities, and it's up to you how to pick from them.

You could always take the most likely token. This is called *greedy* decoding. It's predictable, but it often gets stuck and repeats itself, and you get the same text every time.

You could pick at random with the given probabilities, which is *sampling*. The trouble is the long tail. If there are 50,000 tokens and each bad one has a tiny chance, together they still come up now and then, and one strange word can throw off the rest of the text.

So people combine a few settings:
- *Temperature* divides the scores before softmax. Below 1 the text gets safer, above 1 it gets wilder
- *Top-k* keeps only the k most likely tokens and drops the others
- *Top-p* keeps the most likely tokens until their probabilities add up to p, such as 0.9. When the model is sure, that may be one token, and when it isn't, it may be hundreds

After dropping tokens, you scale the rest so that they add up to 1 again. None of this changes the model. The same model can write careful or silly text depending on these numbers.`,
  code: [
    { t: "The same scores at three temperatures", c: String.raw`import math, random
random.seed(1)

words = ["mat", "floor", "sofa", "moon"]
scores = [3.0, 2.2, 1.5, -0.5]

def softmax(scores):
    top = max(scores)
    powers = [math.exp(s - top) for s in scores]
    return [p / sum(powers) for p in powers]

for temperature in [0.3, 1.0, 2.0]:
    probs = softmax([s / temperature for s in scores])
    picks = random.choices(words, probs, k=8)
    print(temperature, [round(p, 2) for p in probs])
    print("   ", " ".join(picks))` },
    { t: "Top-p by hand", c: String.raw`probs = {"mat": 0.55, "floor": 0.25, "sofa": 0.15, "moon": 0.05}
p = 0.9

kept, total = {}, 0
for word, q in sorted(probs.items(), key=lambda x: -x[1]):
    kept[word] = q
    total += q
    if total >= p:                 # enough, drop the rest
        break

print({w: round(q / total, 2) for w, q in kept.items()})` },
  ],
  traps: ["A temperature of 0 would divide by zero. Programs treat 0 as a sign to take the most likely token.", "Apply the temperature before you cut with top-p. In the other order you get different tokens."],
  quiz: [
    { q: "Your model repeats the same phrase again and again. What do you try first?", o: ["A higher temperature", "A lower temperature", "Top-k with k = 1"], a: 0, w: "Repeating is typical for greedy or very low temperature. ~k = 1~ is greedy too." },
    { q: "The model is 95% sure of one token. How many tokens does top-p keep with p = 0.9?", o: ["All of them", "1", "9"], a: 1, w: "The first token already reaches 0.9." }],
  ex: { p: "Write ~top_k(probs, k)~. Keep the ~k~ largest probabilities, set the others to 0, and scale the kept ones so they add up to 1. The order of the list stays the same. You can assume there are no ties.",
    starter: String.raw`def top_k(probs, k):
    return probs`,
    hint: "~sorted(probs, reverse=True)[:k][-1]~ is the smallest probability that you keep.",
    tests: [["top_k([0.5, 0.1, 0.4], 1)", "[1.0, 0.0, 0.0]"], ["top_k([0.1, 0.6, 0.3], 2)", "[0.0, 0.6666667, 0.3333333]"], ["top_k([0.2, 0.8], 5)", "[0.2, 0.8]"]],
    sol: String.raw`def top_k(probs, k):
    limit = sorted(probs, reverse=True)[:k][-1]
    kept = [p if p >= limit else 0.0 for p in probs]
    total = sum(kept)
    return [p / total for p in kept]` },
  do: [
    { id: "pick-token", t: "Sample without random.choices", d: "Medium", p: "Write ~pick(probs, r)~. ~r~ is a random number from 0 up to 1. Walk through the probabilities, adding them up, and return the first position where the running total is greater than ~r~. If rounding means none is, return the last position.",
      starter: "def pick(probs, r):\n    return -1", hint: "Keep a running total. Return ~i~ as soon as ~r < total~.",
      tests: [["pick([0.2, 0.5, 0.3], 0.1)", "0"], ["pick([0.2, 0.5, 0.3], 0.2)", "1"], ["pick([0.2, 0.5, 0.3], 0.95)", "2"], ["pick([0.5, 0.4999], 0.99999)", "1"]],
      sol: "def pick(probs, r):\n    total = 0\n    for i, p in enumerate(probs):\n        total += p\n        if r < total:\n            return i\n    return len(probs) - 1" },
    { id: "top-p", t: "Top-p", d: "Medium", p: "Write ~top_p(probs, p)~. Keep the largest probabilities until they add up to at least ~p~, set the rest to 0 and scale the kept ones to add up to 1. Keep the order of the list.",
      starter: "def top_p(probs, p):\n    return probs", hint: "Sort the positions with ~sorted(range(len(probs)), key=lambda i: -probs[i])~ and collect them in a set.",
      tests: [["top_p([0.5, 0.25, 0.25], 0.4)", "[1.0, 0.0, 0.0]"], ["top_p([0.125, 0.625, 0.25], 0.8)", "[0.0, 0.7142857, 0.2857143]"], ["top_p([0.25, 0.75], 1.0)", "[0.25, 0.75]"]],
      sol: "def top_p(probs, p):\n    keep, total = set(), 0\n    for i in sorted(range(len(probs)), key=lambda i: -probs[i]):\n        keep.add(i)\n        total += probs[i]\n        if total >= p:\n            break\n    return [q / total if i in keep else 0.0 for i, q in enumerate(probs)]" },
  ] });
