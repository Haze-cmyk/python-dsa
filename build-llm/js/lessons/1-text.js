lesson({ id: "what-is-llm", stage: 0, title: "What an LLM does",
  about: "A language model guesses the next piece of text, and generating is that guess in a loop.", mins: 15, viz: "next",
  body: `A *large language model*, or LLM, does one job. You give it some text and it tells you how likely every possible next piece of text is. After "the cat sat on the", it might give "mat" 30%, "floor" 20%, and thousands of other words a little each.

To write a whole answer, you pick one of those next pieces, add it to the end of the text, and ask again with the longer text. ChatGPT writes its answers this way, one small piece at a time.

So building an LLM comes down to three questions, and the course takes them in this order:
- How do you turn text into numbers that a computer can work with?
- How do you build something that turns those numbers into good guesses?
- How do you improve the guesses by showing it a lot of text?

The model in the first example is a dictionary somebody typed in by hand. It only looks at the last word, so it's not a good one, but the loop around it is the same loop you'll use for the real model at the end. Run it a few times and you'll get different sentences.`,
  code: [
    { t: "A tiny model and the loop around it", c: String.raw`import random

# for each word: which words can follow, and how likely each one is
model = {
    "<start>": {"the": 0.7, "a": 0.3},
    "the": {"cat": 0.5, "dog": 0.3, "mat": 0.2},
    "a": {"cat": 0.4, "dog": 0.6},
    "cat": {"sat": 0.6, "<end>": 0.4},
    "dog": {"sat": 0.3, "<end>": 0.7},
    "sat": {"on": 0.8, "<end>": 0.2},
    "on": {"the": 1.0},
    "mat": {"<end>": 1.0},
}

word = "<start>"
text = []
while True:
    guesses = model[word]                       # ask the model
    word = random.choices(list(guesses), guesses.values())[0]   # pick one
    if word == "<end>":
        break
    text.append(word)                           # add it and go again

print(" ".join(text))` },
  ],
  traps: ["The model never plans a full sentence. It only scores the next piece, and the loop does the rest.", "A likely next word isn't the same as a true one. This is why language models can sound sure and still be wrong."],
  quiz: [
    { q: "What does a language model give you when you hand it some text?", o: ["A finished answer", "A probability for every possible next piece", "The most similar text it has seen"], a: 1, w: "The finished answer only appears when you pick a piece, add it and ask again many times." },
    { q: "Why does the example print a different sentence each time?", o: ["The model changes when it runs", "The next word is picked at random, using the probabilities", "The dictionary has no order"], a: 1, w: "The table stays the same. ~random.choices~ is where the chance comes in." }],
  ex: { p: "Write ~complete(model, word, n)~. It starts with ~word~ and adds the most likely next word ~n~ times. It returns the list of words, including the first one. Stop early if the model has nothing for the current word.",
    setup: String.raw`tiny = {"i": {"like": 0.9, "see": 0.1}, "like": {"green": 0.4, "tea": 0.6}, "tea": {"and": 1.0}, "and": {"tea": 0.2, "cake": 0.8}}
`,
    starter: String.raw`def complete(model, word, n):
    words = [word]
    # n times: look up the last word, add its most likely follower
    return words`,
    hint: "For a dictionary ~d~, ~max(d, key=d.get)~ gives the key with the biggest value.",
    tests: [["complete(tiny, 'i', 2)", "['i', 'like', 'tea']"], ["complete(tiny, 'like', 3)", "['like', 'tea', 'and', 'cake']"], ["complete(tiny, 'and', 5)", "['and', 'cake']"], ["complete(tiny, 'i', 0)", "['i']"]],
    sol: String.raw`def complete(model, word, n):
    words = [word]
    for _ in range(n):
        guesses = model.get(words[-1])
        if not guesses:
            break
        words.append(max(guesses, key=guesses.get))
    return words` },
  do: [
    { id: "sentence-chance", t: "How likely is a sentence?", d: "Easy", p: "Write ~chance(model, words)~. It returns the probability that the model writes exactly these words in this order, given the first one. Multiply the probabilities of each step. A step the model doesn't know has probability 0.",
      setup: String.raw`tiny = {"i": {"like": 0.9, "see": 0.1}, "like": {"green": 0.4, "tea": 0.6}, "tea": {"and": 1.0}}
`,
      starter: "def chance(model, words):\n    p = 1.0\n    return p", hint: "Loop over neighbours with ~zip(words, words[1:])~ and use ~model.get(a, {}).get(b, 0)~.",
      tests: [["chance(tiny, ['i', 'like', 'tea'])", "0.54"], ["chance(tiny, ['i', 'see', 'tea'])", "0.0"], ["chance(tiny, ['tea'])", "1.0"]],
      sol: "def chance(model, words):\n    p = 1.0\n    for a, b in zip(words, words[1:]):\n        p *= model.get(a, {}).get(b, 0)\n    return p" },
    { id: "build-table", t: "Fill the table from text", d: "Medium", p: "Write ~learn(text)~. Split the text into words and return a dictionary like the one in the example, where each word maps to its followers and how often each one followed, as a share of 1.",
      starter: "def learn(text):\n    words = text.split()\n    table = {}\n    return table", hint: "Count first, in a dictionary of dictionaries. Then divide each count by the total for that word.",
      tests: [["learn('a b a c')", "{'a': {'b': 0.5, 'c': 0.5}, 'b': {'a': 1.0}}"], ["learn('go go go')", "{'go': {'go': 1.0}}"], ["learn('one')", "{}"]],
      sol: "def learn(text):\n    words = text.split()\n    table = {}\n    for a, b in zip(words, words[1:]):\n        row = table.setdefault(a, {})\n        row[b] = row.get(b, 0) + 1\n    return {a: {b: n / sum(row.values()) for b, n in row.items()} for a, row in table.items()}" },
  ] });

lesson({ id: "characters", stage: 0, title: "Characters as tokens",
  about: "Giving every character a number, so text becomes a list of numbers and back.", mins: 15,
  body: `A model works with numbers, so the text has to be cut into pieces first, and each piece needs its own number. The pieces are called *tokens*, and the list of all the pieces the model knows is its *vocabulary*.

The simplest way is one token per character. Collect the different characters in your text, sort them, and use the position in that list as the number. Turning text into numbers is called encoding, and turning the numbers back into text is decoding. If you encode something and decode it again you must get the same text back.

The numbers are only names. Token 5 isn't bigger or better than token 4, in the same way that house number 5 isn't more than house number 4.

A vocabulary of characters is tiny, which makes everything easier to look at. The model you train in this course has only 27 tokens, the 26 letters and a newline that marks where a name ends. The price is that texts become long, and the model has to learn to spell before it can learn anything else. The next lesson deals with that.`,
  code: [
    { t: "Build a vocabulary, encode and decode", c: String.raw`text = "hello world"

chars = sorted(set(text))                      # every different character
stoi = {c: i for i, c in enumerate(chars)}     # string to integer
itos = {i: c for i, c in enumerate(chars)}     # integer to string

ids = [stoi[c] for c in "hold"]
back = "".join(itos[i] for i in ids)

print(chars)
print(ids)
print(back)` },
    { t: "The names you'll train on", pre: "names", c: String.raw`print(len(names), "names, such as", names[:5])

text = "\n".join(names) + "\n"        # one long text, one name per line
chars = sorted(set(text))

print(len(text), "characters")
print(len(chars), "different ones:", chars)` },
  ],
  traps: ["Build the vocabulary once and save it with the model. If you rebuild it from another text, the same number can mean a different letter.", "A character that wasn't in the training text has no number, so ~stoi[c]~ crashes. Real tokenizers work on bytes, so that nothing can be unknown."],
  quiz: [
    { q: "The vocabulary is ~['a', 'b', 'n']~. What is \"banana\" as tokens?", o: ["~[1, 0, 2, 0, 2, 0]~", "~[2, 1, 3, 1, 3, 1]~", "~[0, 1, 2]~"], a: 0, w: "b is at position 1, a at 0 and n at 2. Every character gives one number." }],
  ex: { p: "Write ~make_codec(text)~. It returns two functions, ~encode~ and ~decode~, that use the sorted characters of ~text~ as their vocabulary.",
    starter: String.raw`def make_codec(text):
    chars = sorted(set(text))

    def encode(s):
        return []

    def decode(ids):
        return ""

    return encode, decode`,
    hint: "~chars[i]~ already turns a number into a character. For the other way, build a dictionary from character to number.",
    tests: [["make_codec('banana')[0]('nab')", "[2, 0, 1]"], ["make_codec('banana')[1]([1, 0, 2])", "'ban'"], ["(lambda c: c[1](c[0]('low hello')))(make_codec('hello world'))", "'low hello'"]],
    sol: String.raw`def make_codec(text):
    chars = sorted(set(text))
    stoi = {c: i for i, c in enumerate(chars)}

    def encode(s):
        return [stoi[c] for c in s]

    def decode(ids):
        return "".join(chars[i] for i in ids)

    return encode, decode` },
  do: [
    { id: "unknown-token", t: "Deal with unknown characters", d: "Easy", p: "Write ~encode(s, vocab)~ where ~vocab~ is a list of characters. Known characters get their position plus 1. Everything else gets 0, which stands for unknown.",
      starter: "def encode(s, vocab):\n    return []", hint: "Make a dictionary that starts counting at 1, then use ~.get(c, 0)~.",
      tests: [["encode('cab', ['a', 'b', 'c'])", "[3, 1, 2]"], ["encode('a?b', ['a', 'b'])", "[1, 0, 2]"], ["encode('', ['a'])", "[]"]],
      sol: "def encode(s, vocab):\n    stoi = {c: i for i, c in enumerate(vocab, 1)}\n    return [stoi.get(c, 0) for c in s]" },
    { id: "bytes-tokens", t: "Bytes as tokens", d: "Easy", p: "With bytes there are only 256 possible tokens and no unknown ones. Write ~to_bytes(s)~, which returns the UTF-8 bytes of a text as a list of numbers, and ~from_bytes(ids)~, which turns them back into text.",
      starter: "def to_bytes(s):\n    return []\n\ndef from_bytes(ids):\n    return ''", hint: "~s.encode('utf-8')~ gives bytes, and ~list()~ turns them into numbers. ~bytes(ids).decode('utf-8')~ goes back.",
      tests: [["to_bytes('hi')", "[104, 105]"], ["to_bytes('é')", "[195, 169]"], ["from_bytes([226, 130, 172])", "'€'"], ["from_bytes(to_bytes('नमस्ते'))", "'नमस्ते'"]],
      sol: "def to_bytes(s):\n    return list(s.encode('utf-8'))\n\ndef from_bytes(ids):\n    return bytes(ids).decode('utf-8')" },
  ] });

lesson({ id: "bpe", stage: 0, title: "Byte pair encoding",
  about: "How real models get tokens that are longer than a letter, by merging common pairs.", mins: 30, viz: "bpe",
  body: `With one token per character, a page of text becomes thousands of tokens and the model has to read every one. With one token per word, the vocabulary would be endless and a new word or a typo would have no number. Real models use something in between.

*Byte pair encoding*, or BPE, starts with single characters (or bytes). It looks for the two tokens that stand next to each other most often and glues them together into a new token. Then it does the same thing again on the result, and keeps going until the vocabulary is as big as you want.

Common pieces such as "the" or "ing" end up as one token, while a rare word is still spelled out from smaller pieces. GPT-2 has 50,257 tokens made this way, and newer models often have between 100,000 and 260,000. In English a token is about three quarters of a word on average.

To encode new text you apply the same merges in the same order. So the list of merges is the tokenizer, and it has to stay with the model for good.`,
  code: [
    { t: "Train a small tokenizer", c: String.raw`from collections import Counter

def merge(tokens, pair):
    out, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == pair:
            out.append(pair[0] + pair[1])     # glue the two together
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

tokens = list("low lower lowest newer newest")
print(len(tokens), "tokens to begin with")

for step in range(6):
    pairs = Counter(zip(tokens, tokens[1:]))
    best = max(pairs, key=pairs.get)          # the most common pair
    tokens = merge(tokens, best)
    print(f"merge {best} seen {pairs[best]} times, now {len(tokens)} tokens")

print(tokens)` },
  ],
  traps: ["Encoding must apply the merges in the order they were learned, not longest first.", "Spaces belong to tokens too. In most tokenizers \" cat\" and \"cat\" are two different tokens.", "Models are bad at counting letters in a word because they never see the letters, only the token numbers."],
  quiz: [
    { q: "Which pair does BPE merge first in ~aaabab~?", o: ["~a, a~ or ~a, b~, both appear twice", "~b, a~", "~b, b~"], a: 0, w: "The pairs are aa, aa, ab, ba, ab. Two of them appear twice, and the code takes the one it met first." },
    { q: "What happens to a word the tokenizer has never seen?", o: ["It's left out", "It becomes one unknown token", "It's split into smaller known pieces"], a: 2, w: "In the worst case it's spelled out character by character, or byte by byte." }],
  ex: { p: "Real tokenizers work with numbers. Write ~merge(ids, pair, new)~. It returns a new list in which every ~pair~, read from left to right, is replaced by the number ~new~.",
    starter: String.raw`def merge(ids, pair, new):
    out = []
    i = 0
    # step through ids, by 2 when you find the pair and by 1 otherwise
    return out`,
    hint: "Check ~i + 1 < len(ids)~ before you look at ~ids[i + 1]~.",
    tests: [["merge([5, 6, 6, 7, 9, 6, 7], (6, 7), 99)", "[5, 6, 99, 9, 99]"], ["merge([1, 1, 1], (1, 1), 2)", "[2, 1]"], ["merge([3], (3, 3), 4)", "[3]"], ["merge([], (1, 2), 3)", "[]"]],
    sol: String.raw`def merge(ids, pair, new):
    out = []
    i = 0
    while i < len(ids):
        if i + 1 < len(ids) and (ids[i], ids[i + 1]) == tuple(pair):
            out.append(new)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out` },
  do: [
    { id: "top-pair", t: "Find the most common pair", d: "Easy", p: "Write ~top_pair(ids)~. It returns the pair of neighbours that appears most often as a tuple. If there's a tie, return the one that appears first. Return ~None~ for lists with fewer than two items.",
      starter: "def top_pair(ids):\n    return (0, 0)", hint: "~max~ keeps the first of several equal values, and a dictionary remembers the order in which keys were added.",
      tests: [["top_pair([1, 2, 3, 1, 2])", "(1, 2)"], ["top_pair([4, 5, 6])", "(4, 5)"], ["top_pair([7])", "None"]],
      sol: "def top_pair(ids):\n    counts = {}\n    for pair in zip(ids, ids[1:]):\n        counts[pair] = counts.get(pair, 0) + 1\n    return max(counts, key=counts.get) if counts else None" },
    { id: "bpe-decode", t: "Decode merged tokens", d: "Medium", p: "Tokens below 256 are bytes. ~merges~ maps a pair to its new number, in the order they were learned, for example ~{(104, 105): 256}~. Write ~decode(ids, merges)~, which returns the text.",
      starter: "def decode(ids, merges):\n    return ''", hint: "Build a dictionary from number to bytes. Start with ~{i: bytes([i]) for i in range(256)}~ and add one entry per merge.",
      tests: [["decode([256, 33], {(104, 105): 256})", "'hi!'"], ["decode([257], {(97, 98): 256, (256, 97): 257})", "'aba'"], ["decode([79, 75], {})", "'OK'"]],
      sol: "def decode(ids, merges):\n    vocab = {i: bytes([i]) for i in range(256)}\n    for (a, b), new in merges.items():\n        vocab[new] = vocab[a] + vocab[b]\n    return b''.join(vocab[i] for i in ids).decode('utf-8')" },
  ] });

lesson({ id: "examples", stage: 0, title: "Training examples",
  about: "Cutting a long text into questions and answers for the model.", mins: 20, viz: "window",
  body: `You don't need anybody to write questions and answers for a language model, because the text already contains them. Take any place in it: the tokens before that place are the question, and the token that comes next is the answer.

A model can only look at a limited number of tokens at once. That limit is called the *context length* or block size. You cut a piece of that length out of the text and call it ~x~. The answers, ~y~, are the same piece moved one step to the right.

One piece of 8 tokens holds 8 examples. The first token has to predict the second, the first two have to predict the third, and so on up to the whole piece. This way the model also learns to work with very short contexts, which it needs at the start of every new text.

During training you grab a few pieces from random places and handle them together. That group is a *batch*, and it's faster than one piece at a time.

You also need to put some text aside before you start. The model never trains on this *validation* text, so you can use it later to check whether the model learned something general or just remembered what it saw.`,
  code: [
    { t: "One piece holds many examples", c: String.raw`text = "hello world"
block = 5

x = text[0:block]
y = text[1:block + 1]           # the same piece, one step later

for i in range(block):
    print(f"{x[:i + 1]!r:10} -> {y[i]!r}")` },
    { t: "Random batches from the names", pre: "names batch", c: String.raw`rng = np.random.default_rng(0)

x, y = get_batch(train_ids, block=8, size=4, rng=rng)

print("shape:", x.shape)                 # 4 pieces of 8 tokens
print(x)
print(repr(decode(x[0])), "->", repr(decode(y[0])))
print(len(train_ids), "tokens to train on,", len(val_ids), "kept aside")` },
  ],
  traps: ["A piece that starts at ~s~ needs ~block + 1~ tokens, because the last answer is one step further. Stop the random starts early enough.", "Split off the validation text before you train. If the same sentence is in both parts, the check tells you nothing."],
  quiz: [
    { q: "How many predictions does a batch of 4 pieces with 8 tokens each contain?", o: ["4", "8", "32"], a: 2, w: "Every position in every piece predicts its next token, and 4 × 8 is 32." }],
  ex: { p: "Write ~get_piece(ids, start, block)~. It returns ~x~ and ~y~ as two lists. ~x~ has ~block~ tokens from ~start~ on, and ~y~ has the token that follows each of them.",
    starter: String.raw`def get_piece(ids, start, block):
    x = []
    y = []
    return x, y`,
    hint: "Both are slices. The second one starts and ends one position later.",
    tests: [["get_piece([5, 6, 7, 8, 9], 0, 3)", "([5, 6, 7], [6, 7, 8])"], ["get_piece([5, 6, 7, 8, 9], 2, 2)", "([7, 8], [8, 9])"], ["get_piece(list(range(100)), 90, 4)", "([90, 91, 92, 93], [91, 92, 93, 94])"]],
    sol: String.raw`def get_piece(ids, start, block):
    x = ids[start:start + block]
    y = ids[start + 1:start + block + 1]
    return x, y` },
  do: [
    { id: "count-starts", t: "How many places can a piece start?", d: "Easy", p: "Write ~starts(n, block)~. A text has ~n~ tokens. How many different starting positions allow a full ~x~ and a full ~y~ of length ~block~? Return 0 if none do.",
      starter: "def starts(n, block):\n    return -1", hint: "Try n = 5 and block = 3 on paper. A start at 0 uses tokens 0 to 3.",
      tests: [["starts(5, 3)", "2"], ["starts(4, 3)", "1"], ["starts(3, 3)", "0"], ["starts(1000, 256)", "744"], ["starts(2, 10)", "0"]],
      sol: "def starts(n, block):\n    return max(0, n - block)" },
    { id: "split-docs", t: "Split without leaking", d: "Medium", p: "Write ~split(docs, share)~. The first ~share~ of the documents go to training and the rest to validation, but a document that is an exact copy of an earlier one must be thrown away first. Round the number of training documents down.",
      starter: "def split(docs, share):\n    return docs, []", hint: "~list(dict.fromkeys(docs))~ removes copies and keeps the order.",
      tests: [["split(['a', 'b', 'a', 'c', 'd'], 0.5)", "(['a', 'b'], ['c', 'd'])"], ["split(['x', 'x', 'y'], 0.9)", "(['x'], ['y'])"], ["split([], 0.9)", "([], [])"]],
      sol: "def split(docs, share):\n    docs = list(dict.fromkeys(docs))\n    cut = int(len(docs) * share)\n    return docs[:cut], docs[cut:]" },
  ] });
