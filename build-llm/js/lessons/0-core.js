/* Course data starts here. Each stage file calls lesson({...}) once per lesson.
   Prose uses a tiny markup: ~code~, *italic*, "- " for list items, blank line for a new paragraph.
   do: is the list of practice tasks. Code with where: "..." can't run on the page and only gets a Copy button. */
const STAGES = [
  { name: "Text into numbers", as: "Drawn as a row of tokens" },
  { name: "Guess the next token", as: "Drawn as probabilities" },
  { name: "How a model learns", as: "Drawn as a neural network" },
  { name: "Attention", as: "Drawn as a causal mask" },
  { name: "Build the GPT", as: "Drawn as a stack of blocks" },
  { name: "Train it", as: "Drawn as a falling loss" },
  { name: "Make it useful", as: "Drawn as a chat" },
];
const LESSONS = [];
const lesson = (o) => LESSONS.push(o);

/* Helper code loaded before an example or exercise, for instance pre: "names batch".
   Order matters: names, batch, tensor, gpt, adam. what is shown to the learner; show replaces code that is too long to read. */
const HELPERS = {
  names: { what: "names, a list of 1,280 first names", show: `names = ["francisco", "sundar", "milner", "louie", "jef", "jim", ...]`, code: String.raw`names = """
francisco sundar milner louie jef jim kirk brendan bradford pradeep isabelle ahmet dominick teriann ramesh norman michel moore brian clement susanne
shakil cathy harry ralf rahul jerry troy heinz anderson joni matt helge lila jacob rainer sedat brett nichael marci gregory norm hui sylvan mitchell
pablo cristina chet elric rakhal alain jimmy rebecca konrad dimitry dean miriam ami alan shyam fay metin kevin hiroyuki narendra matthias avery bernie
craig eduardo colin stuart toerless bobby winston marnix joachim carter teruyuki earle lois takayuki jingbai adam prakash mayo kenn pratt jack jenine
victoria elijah juha saiid syed andy roderick winnie felix matti eric noemi julius barrio think raul martyn pieter naren pamela julie jaime jock bud
josip spy mick mike saul kory geoff gregg joon kylo wes philip vivek keith michiel sangho miriamne roxie carole darin mary juergen stephe uri scott
major jeffie syd leigh manjeri penny gregge ronni louiqa lin rick gideon hirofumi lievaart ahmed sanjeev oliver venkata arlene srinivas jiri daniele
damon norbert dawn stanislaw vistlik mann jussi laurence those pitawas jean kathryn annie jacques sandy nicolo leila matthew jin kit johan socorrito
loyd joseph marla the ken noam myron sherri jamie ric micky morris dawson gil son erick donna merril delbert phillip janice ray charlene erik
granville tuna rex jitendra tal jwahar kris lewis celia debbie mahesh mah cris per andries glenn jennifer lord miek sid elwood paul lindsay kevan
rodney hein niall sharada bert peggy tyler mariou sriram tobias sjouke emmett pandora ned mott markus leads morgan mac boyd panacea murat lana curtis
charles heather val frank terri syun daniel dwight roberto hirotoshi jarmo skeeter wendi francois hurf swamy rayan kimberly sorrel monty skef giles
irwin kristin michelle chris ann clark juliane tandy saify timothy wilson dewey vassos murthy revised alexis tammy rodent jurevis cindy joubert curt
leslie sandeep earl sherman soohong olivier nicolette brandon gerald juan nici blaine mikey jun shahid cary shai louise guillermo rajiv leith linley
jill maureen kuldip shuvra elsa fletcher debi collin todd pete raman amy michael panzer rajeev russell spencer jianyun roy raymond rafael roland
kazuhiro boyce tigger valentin stewart duane rhonda nou karen jinchao ima taurus ramadoss sharan edith lisa oscar vinod hazel terry lucifer manuel
hilda suu carol serdar emil suresh seymour ginny oskar dana urs jochen sho geoffrey bertrand hume kyung charleen lawrence damone marshall real adlai
tracy jagath rajarshi nick arne laurent loren marion johnathan jeannette mechael brender dani jerome elisabeth dirk neville samuel ravi bill lum dale
matthieu willie bryce varda sanand stanly jordan tran irving toft catherine gilles wilmer derek frances ted ian moses gunnar mark shutoku roxana
lindsey stacy vincenzo marlena kevyn amir amanda juliet antonio pierce clarence murray bruce ariel susan simon timo space randal ofer vilhelm byron
petr henry chuck courtney pam johnny pontus jeff kiki kamiya pim edmond dion carsten kriton malloy hartmann jelske will devon ernest vernon betty
harvey max seth sjaak case horst carl rudolph vicki tony mario randolph daren shaw jane tollefsen knute alexander gill kaj calvin gunter ramanan
joanne jong briggs hank june rogue luis caroline howard randy billy woody honzo dominic victor kemal evelyn lynne antonella jesse martha laurel tricia
yvonne santa donn piet nigel florian ellen owen bobbie ravindran srivatsan sergei page jay barry tovah bea izzy brad shel elias steen sanity jess tuan
joe randell jeremy christian patrice sharon edmund griff oleg ben takeuchi sergeant lui meeks rupert list ole myrick liyuan bart svante hunter marcia
hohn larry justin harmon shatter kanthan lester clifford krzysztof thad stacey vice pierette marsha sofia tai kieran marsh lukas piotr brooke jon
knudsen perry rabin kayvan nicolas guido rafik jason old aaron george liza root josh janos suyog knut helen merat reinhard casper evan leonard
alejandro klaudia walt shean ritalynne emily wade hillel subra shannon caleb izchak johnnie hamilton tolerant clem ruth marco kurt franklin eliot
darci plastic charlie emma panos spyros eddy dorian vick linda anatole allen pantelis morton merton dalton wendell kikki ramon drew elliott win skip
ilya karl presley james butler deb johann lex nora mehrdad gerard malus hsuan reid hillary donovan jayesh pia luke toby vickie beverly trey norma
linder dylan phil juri angus stagger claudia julian himawan gretchen lloyd hotta neil archie klaus ssi sanjib terrance cindie connie herbert philippe
nicholas lee carisa billie lar theodore claudio vance kerri naomi marie everett fred darrell marty clare hector lorraine judy becky nadeem sugih moe
elizabeth luc len kim tim irfan masanobu diane jisheng stan jones radek donne dick lonhyn marcos vic louis jos patty kamel conrad aimee molly don
vishal sir cole turkeer robin huashi ritchey pilar miles roxane van cathrin sabrina gypsy tait barbara alison rolfe isaac lou amarth trevor teri clyde
grace hsi terrence thuan nancy jarl piete reiner kenneth jakob sonny marcel price dustin doyle magnus mat anton claire sumitro vincent farouk corey
darryl margot miki kerry malcolm stanley gabriel samir anatoly maurice stephen celeste daryl wolfgang ethan laurie julia marvin brent floyd raghu
siping chip mysore cory toufic valeria judge romain tarmi nhan polly jose part christina torsten jonathan hans patrick miltos ernie raj vladislav
alvin sheila tanya tahsin saad eileen rudy sergio dorothy trent allan dennis dory bob rob nils patricio lenny kelly brandi straka doug floria kristen
patricia nelken pria cynthia tommy sridharan pierre holly dieter shamim lori kolkka rajendra blake jeanne mitch blair elvis olaf tao harold douglas
dannie francis surya kee suzan eddie hal lyndon scot vadim sanche ramiro naim les naresh deborah duke tareq jeffrey laurianne sidney barney barbra
thomas frederic hon jeannie gary siegurd meehan richard rik alastair amigo rees gale lowell dave bradley fritz jinny masanao dwayne rolf eugene novo
stephanie kees nikolai roman ram sonja brandy pat mikael clara valerie marc clayton tad bryan clarissa izumi kusum nate donnie william russ sofoklis
pratap olof robert irvin blayne alex mahmoud leo alberto rod omar anne tom bret elliot ragnar walter ross ranjit kate king eva spike harv edwin robbin
betsy kirsten diana kent knapper bernard herman raphael naoto kyle leon bruno grant carlo takao charley natraj teresa hienz belinda hwa angela spock
brenda murph kenton vern casey john pravin mats roberta shankar lea ricardo piercarlo donal ernst starbuck mara manny micheal steven lynnette kathleen
sehyo giovanni graeme edward cliff beth carolyn jesus ron tharen mongo dan warren jacobson peter manolis eli lucius hughes frederick andrew kinch
niels loukas andrea sandra saqib lance werner david rusty hitoshi wendy ira danielle marilyn hugh mohammad benjamin seenu greg randall janet benson
alf edgar joshua vaughn gail lars leung christie susumu lenora bonnie jackye duncan laura bucky spass lorenzo neal vladimir shirley jeanette raja
shane jarvis pedro saumya wayne gene beckie erwin nguyen andreas jeany anita phill isidore sekar joyce del julianto herb paola marek mwa liber anthony
dimetry ricky sam lorien ralph kyu kelvin glynn vijay suwandi galen glen cathryn kristian margie heidi denis kathy jorge kimmo amos rajesh andre clay
cecilia barrett wolf steve cristi harris stevan guy jennie arnold ramneek lynn sridhar spudboy adrian marian travis mason ronald olson sarah huey sue
melinda roger brodie paula indra suzanne shari earnie sergiu mosur albert thierry kay ramsey martin margaret shadow ninja jerrie stefan sri hubert
amedeo jeffery sanjay gordon graham nathaniel theo leora bjorne renu audrey rudolf mickey trying shawn gigi deirdre sedovic ping coleen milo stephan
micah gregor orville ning joel rodger barton tor nathan sassan sandip tomas kitty leif herve sean vince sanford maarten dori lanny heinrich danny
sunil ozan anna kristi rand jared jerald maria jesper stu sally pilot jayant sigurd arthur pascal jan moran alfred srikanth antony annard axel liz
darren tracey jem kari raanan agatha vicky phiroze nanda art roxanne cyrus israel monica rich raif sal donald judith carlos tanaka elaine
""".split()
` },
  batch: { what: "encode(), decode(), train_ids, val_ids and get_batch()", code: String.raw`import numpy as np

text = "\n".join(names) + "\n"
chars = sorted(set(text))                 # the newline is token 0
stoi = {c: i for i, c in enumerate(chars)}

def encode(s):
    return [stoi[c] for c in s]

def decode(ids):
    return "".join(chars[i] for i in ids)

all_ids = np.array(encode(text))
cut = int(len(all_ids) * 0.9)
train_ids, val_ids = all_ids[:cut], all_ids[cut:]

def get_batch(ids, block, size, rng):
    starts = rng.integers(0, len(ids) - block, size)
    x = np.stack([ids[s:s + block] for s in starts])
    y = np.stack([ids[s + 1:s + block + 1] for s in starts])
    return x, y
` },
  value: { what: "The Value class", code: String.raw`class Value:
    def __init__(self, data, parents=(), back=lambda g: None):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, back

    def __add__(self, other):
        def back(g):
            self.grad += g
            other.grad += g
        return Value(self.data + other.data, (self, other), back)

    def __mul__(self, other):
        def back(g):
            self.grad += g * other.data
            other.grad += g * self.data
        return Value(self.data * other.data, (self, other), back)

    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v.back(v.grad)
` },
  tensor: { what: "NumPy as np, the Tensor class and cross_entropy()", code: String.raw`import numpy as np

class Tensor:
    """An array that remembers how it was made, so it can work out gradients."""
    def __init__(self, data, parents=(), back=None):
        self.data = np.asarray(data, dtype=np.float32)
        self.grad = None
        self.parents = parents
        self.back = back

    @property
    def shape(self):
        return self.data.shape

    def add_grad(self, g):
        while g.ndim > self.data.ndim:            # undo broadcasting
            g = g.sum(0)
        for i, n in enumerate(self.data.shape):
            if n == 1 and g.shape[i] > 1:
                g = g.sum(i, keepdims=True)
        self.grad = g if self.grad is None else self.grad + g

    def __add__(self, other):
        other = other if isinstance(other, Tensor) else Tensor(other)
        def back(g):
            self.add_grad(g)
            other.add_grad(g)
        return Tensor(self.data + other.data, (self, other), back)

    def __mul__(self, other):
        other = other if isinstance(other, Tensor) else Tensor(other)
        def back(g):
            self.add_grad(g * other.data)
            other.add_grad(g * self.data)
        return Tensor(self.data * other.data, (self, other), back)

    def __matmul__(self, other):
        def back(g):
            self.add_grad(g @ other.data.swapaxes(-1, -2))
            other.add_grad(self.data.swapaxes(-1, -2) @ g)
        return Tensor(self.data @ other.data, (self, other), back)

    def __getitem__(self, idx):                   # pick rows, for embeddings
        def back(g):
            full = np.zeros_like(self.data)
            np.add.at(full, idx, g)
            self.add_grad(full)
        return Tensor(self.data[idx], (self,), back)

    def reshape(self, *shape):
        return Tensor(self.data.reshape(shape), (self,), lambda g: self.add_grad(g.reshape(self.shape)))

    def transpose(self, a, b):
        return Tensor(self.data.swapaxes(a, b), (self,), lambda g: self.add_grad(g.swapaxes(a, b)))

    def relu(self):
        on = self.data > 0
        return Tensor(self.data * on, (self,), lambda g: self.add_grad(g * on))

    def mask(self, keep):                         # hide positions before a softmax
        return Tensor(np.where(keep, self.data, -1e9), (self,), lambda g: self.add_grad(g * keep))

    def softmax(self):
        e = np.exp(self.data - self.data.max(-1, keepdims=True))
        p = e / e.sum(-1, keepdims=True)
        return Tensor(p, (self,), lambda g: self.add_grad(p * (g - (g * p).sum(-1, keepdims=True))))

    def norm(self):                               # layer norm: mean 0, spread 1
        d = self.data - self.data.mean(-1, keepdims=True)
        s = np.sqrt((d * d).mean(-1, keepdims=True) + 1e-5)
        y = d / s
        def back(g):
            g = g - g.mean(-1, keepdims=True) - y * (g * y).mean(-1, keepdims=True)
            self.add_grad(g / s)
        return Tensor(y, (self,), back)

    def backward(self):
        order, seen = [], set()
        def visit(t):
            if id(t) not in seen:
                seen.add(id(t))
                for p in t.parents:
                    visit(p)
                order.append(t)
        visit(self)
        self.grad = np.ones_like(self.data)
        for t in reversed(order):
            if t.back:
                t.back(t.grad)

def cross_entropy(logits, targets):
    """Average surprise at the correct tokens."""
    flat, t = logits.data.reshape(-1, logits.shape[-1]), np.asarray(targets).reshape(-1)
    e = np.exp(flat - flat.max(-1, keepdims=True))
    p = e / e.sum(-1, keepdims=True)
    rows = np.arange(len(t))
    def back(g):
        d = p.copy()
        d[rows, t] -= 1
        logits.add_grad((g * d / len(t)).reshape(logits.shape))
    return Tensor(-np.log(p[rows, t] + 1e-9).mean(), (logits,), back)
` },
  gpt: { what: "The GPT class", code: String.raw`class GPT:
    def __init__(self, vocab, block=16, dim=32, heads=4, layers=2, seed=1):
        rng = np.random.default_rng(seed)
        w = lambda *shape: Tensor(rng.normal(0, 0.08, shape))
        self.block, self.heads = block, heads
        self.tok, self.pos = w(vocab, dim), w(block, dim)
        self.layers = [{"qkv": w(dim, 3 * dim), "out": w(dim, dim),
                        "up": w(dim, 4 * dim), "bias": w(4 * dim), "down": w(4 * dim, dim)}
                       for _ in range(layers)]
        self.head = w(dim, vocab)

    def params(self):
        return [self.tok, self.pos, self.head] + [p for l in self.layers for p in l.values()]

    def attention(self, x, l):
        B, T, C = x.shape
        size = C // self.heads
        qkv = (x @ l["qkv"]).reshape(B, T, 3, self.heads, size).transpose(1, 3)   # B, heads, 3, T, size
        q, k, v = [qkv[:, :, i] for i in range(3)]
        scores = (q @ k.transpose(-1, -2)) * size ** -0.5
        weights = scores.mask(np.tril(np.ones((T, T), dtype=bool))).softmax()
        return (weights @ v).transpose(1, 2).reshape(B, T, C) @ l["out"]

    def __call__(self, idx):
        idx = np.asarray(idx)
        x = self.tok[idx] + self.pos[np.arange(idx.shape[1])]
        for l in self.layers:
            x = x + self.attention(x.norm(), l)                                    # talk
            x = x + (x.norm() @ l["up"] + l["bias"]).relu() @ l["down"]            # think
        return x.norm() @ self.head
` },
  adam: { what: "The Adam class", code: String.raw`class Adam:
    def __init__(self, params, lr=0.01):
        self.params, self.lr, self.t = params, lr, 0
        self.m = [np.zeros_like(p.data) for p in params]
        self.v = [np.zeros_like(p.data) for p in params]

    def zero_grad(self):
        for p in self.params:
            p.grad = None

    def step(self):
        self.t += 1
        for p, m, v in zip(self.params, self.m, self.v):
            m += 0.1 * (p.grad - m)                 # average gradient
            v += 0.01 * (p.grad ** 2 - v)           # average squared gradient
            m_hat = m / (1 - 0.9 ** self.t)
            v_hat = v / (1 - 0.99 ** self.t)
            p.data -= self.lr * m_hat / (np.sqrt(v_hat) + 1e-8)
` },
};
const helperCode = (pre) => (pre || "").split(" ").filter(Boolean).map((k) => HELPERS[k].code).join("\n");
