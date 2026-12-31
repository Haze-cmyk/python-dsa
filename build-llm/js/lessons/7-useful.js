lesson({ id: "pytorch", stage: 6, title: "The same model in PyTorch",
  about: "Moving your GPT to a GPU and training it on short stories.", mins: 45,
  body: `Your NumPy model is fine for names, but for whole sentences you need more parameters and a lot more text. For that you want a *GPU*, a chip that does thousands of multiplications at the same time, and a library that can use it. Most people use PyTorch.

You already know nearly everything in the code below. ~nn.Embedding~ is a table you pick rows from, ~nn.Linear~ is ~x @ W + b~, and ~loss.backward()~ does what your ~Value~ class did. ~F.scaled_dot_product_attention~ is your attention function with a fast implementation, and ~is_causal=True~ turns on the mask.

The text is *TinyStories*, a collection of short stories with simple words. It was made to find out how small a model can be and still write proper English, and models with only a few million parameters turned out to be enough. The tokens come from GPT-2's tokenizer, and a special token marks the end of each story.

This code can't run on the page. Open Google Colab, choose a GPU under Runtime and Change runtime type, and paste it into a cell. With these settings the model has about 30 million parameters. Set ~steps~ to 200 first to see that everything works, and then let it run for longer.

If you get an error about memory, make ~size~ or ~block~ smaller. When you want to keep your model, save it with ~torch.save(model.state_dict(), "gpt.pt")~, because Colab deletes its files when you close it.`,
  code: [
    { t: "Install what you need", where: "Google Colab", python: false, c: "!pip install -q tiktoken datasets" },
    { t: "A GPT for short stories", where: "Google Colab, with a GPU", c: String.raw`import torch
import torch.nn as nn
import torch.nn.functional as F
import tiktoken
from datasets import load_dataset

device = "cuda" if torch.cuda.is_available() else "cpu"
block, dim, heads, layers = 256, 384, 6, 6
steps, size = 3000, 32

# the text
enc = tiktoken.get_encoding("gpt2")
stories = load_dataset("roneneldan/TinyStories", split="train[:50000]")
ids = []
for story in stories:
    ids += enc.encode_ordinary(story["text"]) + [enc.eot_token]
ids = torch.tensor(ids)
cut = int(len(ids) * 0.95)
train_ids, val_ids = ids[:cut], ids[cut:]

def get_batch(ids):
    starts = torch.randint(len(ids) - block, (size,))
    x = torch.stack([ids[s:s + block] for s in starts])
    y = torch.stack([ids[s + 1:s + block + 1] for s in starts])
    return x.to(device), y.to(device)

# the model
class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.norm1, self.norm2 = nn.LayerNorm(dim), nn.LayerNorm(dim)
        self.qkv = nn.Linear(dim, 3 * dim)
        self.out = nn.Linear(dim, dim)
        self.ff = nn.Sequential(nn.Linear(dim, 4 * dim), nn.GELU(), nn.Linear(4 * dim, dim))

    def attention(self, x):
        B, T, C = x.shape
        q, k, v = self.qkv(x).split(dim, dim=2)
        q, k, v = [t.view(B, T, heads, C // heads).transpose(1, 2) for t in (q, k, v)]
        y = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        return self.out(y.transpose(1, 2).reshape(B, T, C))

    def forward(self, x):
        x = x + self.attention(self.norm1(x))
        return x + self.ff(self.norm2(x))

class GPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok = nn.Embedding(enc.n_vocab, dim)
        self.pos = nn.Embedding(block, dim)
        self.blocks = nn.Sequential(*[Block() for _ in range(layers)])
        self.norm = nn.LayerNorm(dim)
        nn.init.normal_(self.tok.weight, std=0.02)
        nn.init.normal_(self.pos.weight, std=0.02)

    def forward(self, idx):
        x = self.tok(idx) + self.pos(torch.arange(idx.shape[1], device=idx.device))
        x = self.norm(self.blocks(x))
        return x @ self.tok.weight.T            # the embedding table again, as in GPT-2

def loss_on(ids):
    x, y = get_batch(ids)
    return F.cross_entropy(model(x).view(-1, enc.n_vocab), y.view(-1))

# training
model = GPT().to(device)
print("parameters:", sum(p.numel() for p in model.parameters()))
opt = torch.optim.AdamW(model.parameters(), lr=3e-4)

for step in range(1, steps + 1):
    loss = loss_on(train_ids)
    opt.zero_grad()
    loss.backward()
    nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
    if step % 100 == 0:
        with torch.no_grad():
            val = sum(loss_on(val_ids).item() for _ in range(10)) / 10
        print(f"step {step}  training {loss.item():.2f}  validation {val:.2f}")

# writing
idx = torch.tensor([enc.encode("Once upon a time")], device=device)
with torch.no_grad():
    for _ in range(200):
        scores = model(idx[:, -block:])[0, -1] / 0.8
        new = torch.multinomial(F.softmax(scores, dim=-1), 1)
        if new.item() == enc.eot_token:
            break
        idx = torch.cat([idx, new[None]], dim=1)
print(enc.decode(idx[0].tolist()))` },
  ],
  traps: ["The model and the data have to be on the same device. An error with \"cuda\" and \"cpu\" in it means one of them isn't.", "PyTorch's ~cross_entropy~ wants the raw scores. If you run softmax first, the model still trains, but badly.", "Use ~torch.no_grad()~ when you don't train. Otherwise PyTorch remembers every step for the way back and fills the memory."],
  quiz: [
    { q: "Which line of your NumPy code does ~nn.Linear(dim, 4 * dim)~ replace?", o: ["~x @ up + bias~", "~x.norm()~", "~self.tok[idx]~"], a: 0, w: "A linear layer is a table of weights plus a bias." },
    { q: "What should the first loss be with 50,257 tokens?", o: ["About 3.3", "About 10.8", "About 0"], a: 1, w: "ln(50257) is 10.8, the loss of pure guessing." }],
  ex: { p: "Before training, documents are packed into one long row, so no space is wasted on padding. Write ~pack(docs, end, block)~. ~docs~ is a list of lists of tokens. Put the token ~end~ after each document, join everything, and cut it into pieces of exactly ~block~ tokens. Drop what's left over at the end.",
    starter: String.raw`def pack(docs, end, block):
    return []`,
    hint: "Build one long list first. Then step through it with ~range(0, len(row) - block + 1, block)~.",
    tests: [["pack([[1, 2], [3], [4, 5, 6]], 0, 4)", "[[1, 2, 0, 3], [0, 4, 5, 6]]"], ["pack([[7]], 0, 4)", "[]"], ["pack([[1], [1]], 9, 2)", "[[1, 9], [1, 9]]"]],
    sol: String.raw`def pack(docs, end, block):
    row = []
    for doc in docs:
        row += doc + [end]
    return [row[i:i + block] for i in range(0, len(row) - block + 1, block)]` },
  do: [
    { id: "accumulate", t: "A big batch in small parts", d: "Easy", p: "If a big batch doesn't fit in memory, you work out the gradients for small parts and average them before the step. Write ~accumulate(parts)~. ~parts~ is a list of gradient lists of the same length. Return the average for each parameter.",
      starter: "def accumulate(parts):\n    return []", hint: "~zip(*parts)~ gives you all the gradients of one parameter together.",
      tests: [["accumulate([[1.0, 4.0], [3.0, 0.0]])", "[2.0, 2.0]"], ["accumulate([[5.0]])", "[5.0]"], ["accumulate([[1.0], [2.0], [6.0]])", "[3.0]"]],
      sol: "def accumulate(parts):\n    return [sum(g) / len(parts) for g in zip(*parts)]" },
    { id: "steps-needed", t: "How many steps?", d: "Easy", p: "Write ~steps_for(tokens, size, block, passes)~. It returns how many steps you need to train on ~tokens~ tokens ~passes~ times, with ~size~ pieces of ~block~ tokens in each step. Round up.",
      starter: "def steps_for(tokens, size, block, passes):\n    return 0", hint: "Rounding up without decimals is ~(a + b - 1) // b~.",
      tests: [["steps_for(1000, 2, 50, 1)", "10"], ["steps_for(1001, 2, 50, 1)", "11"], ["steps_for(10000000, 32, 256, 3)", "3663"]],
      sol: "def steps_for(tokens, size, block, passes):\n    per_step = size * block\n    return (tokens * passes + per_step - 1) // per_step" },
  ] });

lesson({ id: "scaling", stage: 6, title: "Size, data and cost",
  about: "What it takes to go from your model to a large one.", mins: 20,
  body: `Your GPT and GPT-3 have almost the same plan. The big difference is the scale. Yours has 27 thousand parameters, GPT-3 has 175 billion, and it was trained on about 300 billion tokens.

Researchers found that the loss falls in a very regular way when you increase the size of the model, the amount of text and the computing time together. These rules are called *scaling laws*. They let you train a few small models and predict how a big one will do before you pay for it.

In 2022 a study known as Chinchilla asked how to spend a fixed budget. Its answer was that you need about 20 tokens of text for each parameter. Most models before it, including GPT-3, were too big for the amount of text they got. Today people often go far beyond 20, because a smaller model that was trained for longer is cheaper to use afterwards. Llama 3 8B was trained on about 15 trillion tokens, which is nearly 1,900 per parameter.

For a rough idea of the cost, count the operations. Training takes about 6 for each parameter and each token, 2 for the way forward and 4 for the way back. A modern GPU does a few hundred trillion of them per second in practice, and you can see in the example what that adds up to.

The amount isn't everything. Cleaning the text, removing copies and choosing good sources can matter as much as a bigger model. That's why a model for one narrow job, trained on well-chosen text, can be surprisingly small.`,
  code: [
    { t: "From your GPT to GPT-3", c: String.raw`gpu = 4e14                     # operations per second, a fast GPU in real use

models = [
    ("your GPT", 27_072, 256_000),
    ("GPT-2 small", 124e6, 20 * 124e6),
    ("1 billion", 1e9, 20 * 1e9),
    ("8 billion", 8e9, 20 * 8e9),
    ("GPT-3", 175e9, 300e9),
]

for name, params, tokens in models:
    work = 6 * params * tokens
    days = work / gpu / 86400
    memory = params * 2 / 1e9            # 2 bytes per parameter
    if days < 1:
        time = f"{days * 24:.2f} hours"
    else:
        time = f"{days:,.0f} days"
    print(f"{name:12} {memory:8.2f} GB   {work:.1e} operations   {time} on one GPU")` },
  ],
  traps: ["The memory for training is much larger than the model. Adam's two averages, the gradients and the values in between all have to fit as well.", "Twenty tokens per parameter is the best way to spend a training budget. It isn't a limit, and more text still makes the model better."],
  quiz: [
    { q: "You have 2 billion tokens of text. Which size fits, by the Chinchilla rule?", o: ["100 million parameters", "2 billion parameters", "40 billion parameters"], a: 0, w: "2 billion divided by 20 is 100 million." },
    { q: "Why would a company train a small model on far more text than the rule says?", o: ["Small models can't overfit", "A small model costs less each time somebody uses it", "Text is free"], a: 1, w: "Training happens once. Using the model happens millions of times." }],
  ex: { p: "Write ~plan(params)~. By the Chinchilla rule, return the number of tokens you need and the number of operations for the training, as a tuple. Use 20 tokens per parameter and 6 operations per parameter and token.",
    starter: String.raw`def plan(params):
    return 0, 0`,
    hint: "The operations are ~6 * params * tokens~.",
    tests: [["plan(10)", "(200, 12000)"], ["plan(1000000)", "(20000000, 120000000000000)"]],
    sol: String.raw`def plan(params):
    tokens = 20 * params
    return tokens, 6 * params * tokens` },
  do: [
    { id: "model-memory", t: "Will it fit?", d: "Easy", p: "Write ~memory_gb(params, bits)~. It returns how many gigabytes the parameters take up if each one is stored with ~bits~ bits. A byte has 8 bits, and a gigabyte is a billion bytes.",
      starter: "def memory_gb(params, bits):\n    return 0.0", hint: "~params * bits / 8~ gives bytes.",
      tests: [["memory_gb(8e9, 16)", "16.0"], ["memory_gb(8e9, 4)", "4.0"], ["memory_gb(124e6, 32)", "0.496"]],
      sol: "def memory_gb(params, bits):\n    return params * bits / 8 / 1e9" },
    { id: "training-days", t: "How long does it take?", d: "Medium", p: "Write ~days(params, tokens, gpus, speed, used)~. ~speed~ is what one GPU could do per second at best, and ~used~ is the share of it you really get, such as 0.4. Return the number of days.",
      starter: "def days(params, tokens, gpus, speed, used):\n    return 0.0", hint: "Divide the operations by what all GPUs really do per second. A day has 86,400 seconds.",
      tests: [["days(1e9, 2e10, 8, 1e15, 0.4)", "0.4340278"], ["days(175e9, 3e11, 1000, 1e15, 0.4)", "9.1145833"]],
      sol: "def days(params, tokens, gpus, speed, used):\n    return 6 * params * tokens / (gpus * speed * used) / 86400" },
  ] });

lesson({ id: "chat-tuning", stage: 6, title: "Teaching it to chat",
  about: "Turning a model that continues text into one that answers.", mins: 30,
  body: `A freshly trained model only continues text. If you ask it "What is the capital of France?", it might go on with "What is the capital of Spain?", because lists of questions look like that. This is a *base model*, and the training so far is called *pretraining*.

To get answers, you train it a little more on examples of conversations. This is *fine-tuning*. It's the same loop with the same loss, but with much less text and a smaller learning rate, because you want to keep what the model knows and only change how it behaves.

The model needs to see who is speaking. So each conversation is written in a fixed form with special tokens, something like this for one message: ~<|im_start|>user~, a new line, the text, ~<|im_end|>~. This form is the *chat template*. A chat program puts your message into the template, adds the start of an assistant message, and lets the model continue. It stops when the model writes the end token.

There's one change to the loss. The model should learn to write the answers and not the questions, so you only count the tokens of the assistant. The others are still in the input, but they get a mask of 0.

In the last example, the TRL library does all of that for you. It takes a base model with 600 million parameters and a set of ready-made conversations. ~assistant_only_loss~ is the mask you've just read about.`,
  code: [
    { t: "A conversation as text, and its mask", c: String.raw`chat = [
    ("user", "What is 2 + 2?"),
    ("assistant", "It's 4."),
    ("user", "Thanks!"),
    ("assistant", "You're welcome."),
]

pieces, mask = [], []
for role, text in chat:
    start = [f"<|im_start|>{role}\n"]
    words = text.split() + ["<|im_end|>"]        # words stand in for tokens
    pieces += start + words
    learn = 1 if role == "assistant" else 0
    mask += [0] + [learn] * len(words)           # it also has to learn to stop

for piece, m in zip(pieces, mask):
    print(m, repr(piece))` },
    { t: "Install the library", where: "Google Colab", python: false, c: "!pip install -q trl" },
    { t: "Fine-tune a real model", where: "Google Colab, with a GPU", c: String.raw`from datasets import load_dataset
from trl import SFTConfig, SFTTrainer

chats = load_dataset("trl-lib/Capybara", split="train[:2000]")

trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B-Base",
    args=SFTConfig(
        output_dir="my-chat-model",
        max_steps=200,
        per_device_train_batch_size=2,
        max_length=1024,
        learning_rate=2e-5,
        assistant_only_loss=True,       # the mask from the first example
        report_to="none",
    ),
    train_dataset=chats,
)
trainer.train()
trainer.save_model()` },
  ],
  traps: ["Use the template the model was trained with. With another one the model still answers, but noticeably worse.", "Don't mask the end token of the answer. If the model never learns to write it, it never stops talking.", "Fine-tuning is good for style and form. For teaching lots of new facts it works poorly, and it's better to put those facts into the prompt."],
  quiz: [
    { q: "Why are the user's tokens masked in the loss?", o: ["The model shouldn't see them", "The model should learn to write answers, not questions", "To save memory"], a: 1, w: "They're still in the input, so the model reads them. They only don't count as something to predict." }],
  ex: { p: "Write ~build(turns)~. ~turns~ is a list of pairs with a role and a list of tokens. Return one list with all the tokens and one mask of the same length, with 1 for tokens of the ~'assistant'~ and 0 for all others.",
    starter: String.raw`def build(turns):
    ids, mask = [], []
    return ids, mask`,
    hint: "Repeating a list works with ~[1] * len(tokens)~.",
    tests: [["build([('user', [5, 6]), ('assistant', [7, 8, 9])])", "([5, 6, 7, 8, 9], [0, 0, 1, 1, 1])"], ["build([('system', [1]), ('user', [2]), ('assistant', [3]), ('user', [4])])", "([1, 2, 3, 4], [0, 0, 1, 0])"], ["build([])", "([], [])"]],
    sol: String.raw`def build(turns):
    ids, mask = [], []
    for role, tokens in turns:
        ids += tokens
        mask += [int(role == "assistant")] * len(tokens)
    return ids, mask` },
  do: [
    { id: "chat-template", t: "Write a chat template", d: "Easy", p: "Write ~to_chat(messages)~. ~messages~ is a list of dictionaries with ~'role'~ and ~'content'~. Each message becomes ~<|im_start|>~, the role, a new line, the content, ~<|im_end|>~ and a new line. At the very end, add ~<|im_start|>assistant~ and a new line, so the model starts to answer.",
      starter: "def to_chat(messages):\n    return ''", hint: "Use an f-string for each message, and join them.",
      tests: [["to_chat([{'role': 'user', 'content': 'Hi'}])", "'<|im_start|>user\\nHi<|im_end|>\\n<|im_start|>assistant\\n'"], ["to_chat([])", "'<|im_start|>assistant\\n'"]],
      sol: "def to_chat(messages):\n    out = ''\n    for m in messages:\n        out += f\"<|im_start|>{m['role']}\\n{m['content']}<|im_end|>\\n\"\n    return out + '<|im_start|>assistant\\n'" },
    { id: "masked-loss", t: "Average only what counts", d: "Easy", p: "Write ~masked_loss(losses, mask)~. Return the average of the losses where the mask is 1. If the mask is 0 everywhere, return 0.0.",
      starter: "def masked_loss(losses, mask):\n    return sum(losses) / len(losses)", hint: "Divide by ~sum(mask)~ and not by the length.",
      tests: [["masked_loss([9.0, 1.0, 3.0], [0, 1, 1])", "2.0"], ["masked_loss([5.0], [0])", "0.0"], ["masked_loss([2.0, 4.0], [1, 1])", "3.0"]],
      sol: "def masked_loss(losses, mask):\n    n = sum(mask)\n    return sum(x * m for x, m in zip(losses, mask)) / n if n else 0.0" },
  ] });

lesson({ id: "lora", stage: 6, title: "LoRA",
  about: "Fine-tuning a big model by training only a small add-on.", mins: 25,
  body: `Fine-tuning a model with 8 billion parameters in the normal way needs a lot of memory. Besides the model itself you need a gradient and Adam's two averages for every parameter, and that doesn't fit on a normal graphics card.

*LoRA* stands for low-rank adaptation, and its idea is to leave the big tables alone. Next to a table ~W~ you put two small ones, ~A~ and ~B~, and use ~x @ W + x @ A @ B~. Only A and B are trained.

Say ~W~ is 4,096 × 4,096, which is nearly 17 million numbers. With a *rank* of 8, A is 4,096 × 8 and B is 8 × 4,096, which is about 65 thousand numbers together, or 0.4% of the original. Multiplied, they still give a full-sized change to ~W~, only a simple one. For fine-tuning that's usually enough, because you want to steer the model and not teach it everything again.

B starts with zeros. So at the start ~A @ B~ is 0, and the model behaves exactly as before. There's also a scale, usually written as alpha divided by the rank, that sets how strongly the add-on counts.

When you're done, you have a small file for the add-on. You can keep several of them for different jobs with one big model, or add ~A @ B~ to ~W~ once and forget about it.

If the big model is also stored with 4 bits per number, this is called QLoRA, and you can fine-tune models with several billion parameters on a free Colab GPU.`,
  code: [
    { t: "Change a table without touching it", c: String.raw`import numpy as np
rng = np.random.default_rng(0)

dim, rank = 64, 2
W = rng.normal(0, 0.1, (dim, dim))                   # the big table, frozen
wanted = W + rng.normal(0, 0.2, (dim, 1)) @ rng.normal(0, 0.2, (1, dim))   # what the new job needs

A = rng.normal(0, 0.1, (dim, rank))
B = np.zeros((rank, dim))                            # zeros: no change at the start
print("numbers in W:", W.size, "  in A and B:", A.size + B.size)

for step in range(101):
    x = rng.normal(size=(32, dim))
    error = x @ W + x @ A @ B - x @ wanted
    if step % 20 == 0:
        print(f"step {step:3}  error {(error ** 2).mean():.5f}")
    grad_B = (x @ A).T @ error / 32                  # gradients for A and B only
    grad_A = x.T @ error @ B.T / 32
    A -= 0.2 * grad_A
    B -= 0.2 * grad_B` },
    { t: "Install the libraries", where: "Google Colab", python: false, c: "!pip install -q trl peft" },
    { t: "LoRA on a real model", where: "Google Colab, with a GPU", c: String.raw`from datasets import load_dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B-Base",
    args=SFTConfig(output_dir="my-lora", max_steps=200, per_device_train_batch_size=2,
                   max_length=1024, learning_rate=2e-4, report_to="none"),
    train_dataset=load_dataset("trl-lib/Capybara", split="train[:2000]"),
    peft_config=LoraConfig(r=16, lora_alpha=32, task_type="CAUSAL_LM"),
)
trainer.train()
trainer.save_model()                    # saves only the small tables` },
  ],
  traps: ["Don't start A and B both with zeros. Then both gradients are 0 as well and nothing ever changes.", "A LoRA file only works together with the exact model it was trained on."],
  quiz: [
    { q: "Why does B start with zeros?", o: ["To save memory", "So the model behaves as before when training starts", "Because random numbers aren't allowed"], a: 1, w: "~A @ B~ is 0 then, and nothing is added to the output yet." },
    { q: "What does a higher rank give you?", o: ["A smaller file", "Room for more complicated changes, with more parameters", "Faster training"], a: 1, w: "The tables get bigger with the rank. Values from 8 to 64 are common." }],
  ex: { p: "Write ~lora(x, W, A, B, alpha)~ for NumPy tables. Return the normal output plus the output of the add-on, scaled by ~alpha~ divided by the rank. Don't work out ~A @ B~ first, because that would be a table as big as ~W~.",
    starter: String.raw`import numpy as np

def lora(x, W, A, B, alpha):
    return x @ W`,
    hint: "The rank is ~A.shape[1]~. Python works from left to right, so ~x @ A @ B~ stays small.",
    tests: [["lora(np.array([[1.0, 2.0]]), np.eye(2), np.array([[1.0], [1.0]]), np.array([[0.0, 1.0]]), 2)", "[[1.0, 8.0]]"], ["lora(np.array([[1.0, 0.0]]), np.eye(2), np.ones((2, 4)), np.ones((4, 2)), 2)", "[[3.0, 2.0]]"], ["lora(np.array([[5.0]]), np.array([[2.0]]), np.array([[3.0]]), np.array([[0.0]]), 1)", "[[10.0]]"]],
    sol: String.raw`import numpy as np

def lora(x, W, A, B, alpha):
    return x @ W + x @ A @ B * (alpha / A.shape[1])` },
  do: [
    { id: "lora-share", t: "How small is the add-on?", d: "Easy", p: "Write ~share(rows, cols, rank)~. It returns the number of values in A and B together, divided by the number in the original table.",
      starter: "def share(rows, cols, rank):\n    return 1.0", hint: "A has ~rows * rank~ values and B has ~rank * cols~.",
      tests: [["share(4096, 4096, 8)", "0.00390625"], ["share(10, 10, 5)", "1.0"], ["share(100, 50, 2)", "0.06"]],
      sol: "def share(rows, cols, rank):\n    return rank * (rows + cols) / (rows * cols)" },
    { id: "merge-lora", t: "Merge it into the model", d: "Easy", p: "Write ~merge(W, A, B, alpha)~. Return a single table that gives the same output as the big table and the add-on together. Don't change ~W~ itself.",
      starter: "import numpy as np\n\ndef merge(W, A, B, alpha):\n    return W", hint: "Now you do need ~A @ B~, with the same scale as before.",
      tests: [["merge(np.zeros((2, 2)), np.array([[1.0], [2.0]]), np.array([[3.0, 4.0]]), 1)", "[[3.0, 4.0], [6.0, 8.0]]"], ["merge(np.ones((1, 1)), np.ones((1, 2)), np.ones((2, 1)), 4)", "[[5.0]]"]],
      sol: "import numpy as np\n\ndef merge(W, A, B, alpha):\n    return W + A @ B * (alpha / A.shape[1])" },
  ] });

lesson({ id: "preferences", stage: 6, title: "Learning from preferences",
  about: "Using people's choices between two answers to make a model more helpful.", mins: 30,
  body: `With fine-tuning you show the model good answers to copy. But for many questions it's hard to write the perfect answer, and much easier to look at two and say which one is better. You can train a model with that kind of information too.

The first method that worked well is *RLHF*, reinforcement learning from human feedback. People compare pairs of answers. From their choices you train a second model, the *reward model*, which gives a score to any answer. Then the language model writes answers, gets scores, and is changed so that answers with high scores become more likely. This is how the first ChatGPT was made, on top of normal fine-tuning.

RLHF has many moving parts. *DPO*, direct preference optimization, reaches a similar goal with one loss function and no reward model. For each pair you work out how much more likely the model has made the chosen answer, compared with a frozen copy of itself from the start. You do the same for the rejected one. The loss gets smaller when the first number grows and the second one shrinks.

The frozen copy is there as an anchor. Without it, the model could drift far away and forget how to write proper sentences, just to push the difference up.

Models learn what gets chosen, and that isn't always what you want. If people tend to pick longer or more flattering answers, the model becomes wordy and flattering. So a lot of the work goes into good comparisons.

More recent models are also trained on problems where a program can check the answer, such as maths and code. The model tries many times, and the attempts that turn out right are made more likely. This is an important part of how models learn to reason in long steps.`,
  code: [
    { t: "DPO with four answers", c: String.raw`import math

answers = ["helpful", "rude", "too long", "made up"]
start = [0.0, 1.0, 0.5, 0.8]                 # scores of the frozen copy
scores = start[:]
pairs = [(0, 1), (0, 3), (2, 1), (0, 2)]     # (chosen, rejected)

def softmax(s):
    e = [math.exp(x) for x in s]
    return [x / sum(e) for x in e]

def show(label):
    print(label, {a: round(p, 2) for a, p in zip(answers, softmax(scores))})

show("before")
for step in range(200):
    for good, bad in pairs:
        gap = (scores[good] - scores[bad]) - (start[good] - start[bad])
        push = 1 - 1 / (1 + math.exp(-gap))  # big while the gap is small
        scores[good] += 0.05 * push
        scores[bad] -= 0.05 * push
show("after ")`, slow: 1 },
    { t: "DPO on a real model", where: "Google Colab, with a GPU and trl installed", c: String.raw`from datasets import load_dataset
from trl import DPOConfig, DPOTrainer

trainer = DPOTrainer(
    model="Qwen/Qwen3-0.6B",
    args=DPOConfig(output_dir="my-dpo-model", max_steps=200, per_device_train_batch_size=1,
                   max_length=512, learning_rate=1e-6, report_to="none"),
    train_dataset=load_dataset("trl-lib/ultrafeedback_binarized", split="train[:2000]"),
)
trainer.train()` },
  ],
  traps: ["Preference training comes after fine-tuning. The model has to be able to give reasonable answers before you can choose between them.", "A higher reward isn't always a better answer. If the reward model has a weak spot, the language model will find it."],
  quiz: [
    { q: "What does DPO do without that RLHF needs?", o: ["Pairs of answers", "A separate reward model", "A language model"], a: 1, w: "DPO goes straight from the pairs to a loss for the language model." }],
  ex: { p: "Write ~dpo_loss(good, bad, good_ref, bad_ref, beta)~. The first two are the log-probabilities the model gives to the chosen and the rejected answer, and the next two come from the frozen copy. With gap = (good - good_ref) - (bad - bad_ref), the loss is -ln(sigmoid(beta × gap)), where sigmoid(z) is 1 / (1 + e^(-z)).",
    starter: String.raw`import math

def dpo_loss(good, bad, good_ref, bad_ref, beta):
    return 0.0`,
    hint: "-ln(sigmoid(z)) is the same as ~math.log(1 + math.exp(-z))~.",
    tests: [["dpo_loss(-5.0, -5.0, -5.0, -5.0, 0.1)", "math.log(2)"], ["dpo_loss(-1.0, -3.0, -2.0, -2.0, 1.0)", "0.1269280"], ["dpo_loss(-3.0, -1.0, -2.0, -2.0, 1.0)", "2.1269280"]],
    sol: String.raw`import math

def dpo_loss(good, bad, good_ref, bad_ref, beta):
    gap = (good - good_ref) - (bad - bad_ref)
    return math.log(1 + math.exp(-beta * gap))` },
  do: [
    { id: "reward-loss", t: "Train the reward model", d: "Easy", p: "A reward model gives one score to each answer, and the chosen one should be higher. Write ~reward_loss(pairs)~. ~pairs~ is a list of (score of the chosen, score of the rejected). Return the average of -ln(sigmoid(chosen - rejected)).",
      starter: "import math\n\ndef reward_loss(pairs):\n    return 0.0", hint: "For one pair it's ~math.log(1 + math.exp(bad - good))~.",
      tests: [["reward_loss([(1.0, 1.0)])", "math.log(2)"], ["reward_loss([(2.0, 0.0), (0.0, 3.0)])", "1.5877577"]],
      sol: "import math\n\ndef reward_loss(pairs):\n    return sum(math.log(1 + math.exp(bad - good)) for good, bad in pairs) / len(pairs)" },
    { id: "best-of", t: "Best of n", d: "Easy", p: "A simple way to use a reward model is to write several answers and keep the best one. Write ~best_of(answers, reward)~, where ~reward~ is a function that scores one answer. If the best score is shared, return the shortest of those answers.",
      starter: "def best_of(answers, reward):\n    return answers[0]", hint: "~max~ can use a tuple as its key. A minus sign makes shorter better.",
      tests: [["best_of(['no', 'yes please', 'yes'], lambda a: a.count('yes'))", "'yes'"], ["best_of(['a', 'bb', 'ccc'], len)", "'ccc'"]],
      sol: "def best_of(answers, reward):\n    return max(answers, key=lambda a: (reward(a), -len(a)))" },
  ] });

lesson({ id: "run-local", stage: 6, title: "Run a model yourself",
  about: "Making a model small enough for your own computer, and where to go from here.", mins: 25,
  body: `Many companies publish the parameters of their models, so you can download them and run them on your own computer. For a model with 8 billion parameters at 16 bits each you'd need 16 GB just to hold it, which is too much for most laptops.

The way out is *quantization*, which means storing each number with fewer bits. With 4 bits you have at most 16 different values. You take a group of weights, find the largest one, and divide the range into equal steps. Then you store the number of the step for each weight, plus one scale for the whole group. To use a weight, you multiply its step by the scale.

The numbers aren't exact any more, but the model hardly notices, because each result is a sum of thousands of them and the small errors mostly cancel out. At 8 bits you usually can't tell the difference. At 4 bits you lose a little, and the model takes a quarter of the space. Below that it gets worse quickly.

The easiest way to try it is Ollama. Install it, type the first command below, and it downloads a small model that's already quantized and opens a chat in your terminal. If the model is too slow or too simple, pick another size from its library. As a rough guide, the file should take up no more than about two thirds of your memory.

That's the end of the course. You've gone from counting letters to every main part of a modern language model. To keep going, train the PyTorch version on a text you care about, or read the code of nanoGPT, which you should be able to follow now. When you read about a new model, look at what it changes compared with yours. It's usually less than you'd expect.`,
  code: [
    { t: "Round the weights to fewer bits", c: String.raw`import numpy as np
rng = np.random.default_rng(0)

W = rng.normal(0, 0.1, (256, 256))
x = rng.normal(size=(1, 256))
exact = x @ W

for bits in [8, 4, 3, 2]:
    top = 2 ** (bits - 1) - 1                     # 127 for 8 bits, 7 for 4 bits
    scale = np.abs(W).max(axis=0) / top           # one scale per column
    steps = np.round(W / scale)                   # whole numbers, cheap to store
    error = np.abs(x @ (steps * scale) - exact).mean() / np.abs(exact).mean()
    print(f"{bits} bits   {2 * top + 1:3} values   off by {error:6.1%}")` },
    { t: "Chat with a small model", where: "your terminal, after installing Ollama from ollama.com", python: false, shell: 1, c: "ollama run qwen3:0.6b" },
  ],
  traps: ["Quantize after training. The small changes of a training step would disappear when you round.", "Use one scale per small group of weights. With one scale for a whole table, a single large weight makes the steps too coarse for all the others."],
  quiz: [
    { q: "How big is a model with 7 billion parameters at 4 bits?", o: ["About 28 GB", "About 7 GB", "About 3.5 GB"], a: 2, w: "4 bits are half a byte, so it's 7 billion halves." }],
  ex: { p: "Write ~quantize(ws, bits)~ for a list of weights that aren't all 0. The largest step is 2^(bits - 1) - 1, and the scale is the largest absolute weight divided by that. Return the list of rounded steps as whole numbers, and the scale.",
    starter: String.raw`def quantize(ws, bits):
    return [0] * len(ws), 1.0`,
    hint: "~round(w / scale)~ gives the step. ~max(abs(w) for w in ws)~ is the largest absolute weight.",
    tests: [["quantize([1.0, -0.4, 0.25], 8)", "([127, -51, 32], 0.0078740)"], ["quantize([1.0, -0.4, 0.25], 4)", "([7, -3, 2], 0.1428571)"], ["quantize([-6.0, 3.1], 3)", "([-3, 2], 2.0)"]],
    sol: String.raw`def quantize(ws, bits):
    top = 2 ** (bits - 1) - 1
    scale = max(abs(w) for w in ws) / top
    return [round(w / scale) for w in ws], scale` },
  do: [
    { id: "worst-error", t: "How far off is it?", d: "Medium", p: "Write ~worst(ws, bits)~. Quantize the weights as in the exercise, turn them back into decimals, and return the largest distance between an original weight and its rounded version.",
      starter: "def worst(ws, bits):\n    return 0.0", hint: "The rounded version is ~round(w / scale) * scale~.",
      tests: [["worst([1.0, 0.5], 2)", "0.5"], ["worst([1.0, -0.4, 0.25], 4)", "0.0357143"], ["worst([3.0, 1.0, -2.0], 3)", "1e-9"], ["worst([1.0, 0.3], 2)", "0.3"]],
      sol: "def worst(ws, bits):\n    top = 2 ** (bits - 1) - 1\n    scale = max(abs(w) for w in ws) / top\n    return max(abs(w - round(w / scale) * scale) for w in ws)" },
    { id: "which-model", t: "Which model fits?", d: "Easy", p: "Write ~largest(models, memory)~. ~models~ maps names to billions of parameters, and ~memory~ is in GB. Stored with 4 bits, a model needs half a GB per billion parameters, plus 20% extra for the cache. Return the name of the largest model that fits, or ~None~.",
      starter: "def largest(models, memory):\n    return ''", hint: "Collect the names that fit first. ~max~ with ~default=None~ deals with an empty list.",
      tests: [["largest({'small': 0.6, 'medium': 8, 'big': 32}, 8)", "'medium'"], ["largest({'small': 0.6, 'medium': 8, 'big': 32}, 24)", "'big'"], ["largest({'big': 32}, 8)", "None"]],
      sol: "def largest(models, memory):\n    fits = [m for m, size in models.items() if size * 0.5 * 1.2 <= memory]\n    return max(fits, key=models.get, default=None)" },
  ] });
