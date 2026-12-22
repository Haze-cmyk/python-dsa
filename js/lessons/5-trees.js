lesson({ id: "recursion", stage: 4, title: "Recursion", mins: 35, viz: "factorial",
  hook: "Solve a problem by asking for the answer to a smaller one.",
  body: `You're in a cinema queue and want to know your position. You ask the person ahead for theirs and add one. They do the same. The first person says "I'm number 1", and the answers travel back.

A recursive function has two parts:
- **Base case**: a version so small that you know the answer
- **Recursive case**: call yourself on something **smaller**, then use that result

Each call waits, with its own variables, on the **call stack** until the call it made returns. The visualizer shows calls piling up and then finishing in reverse order.

**The mindset that helps most:** trust the smaller call. Don't trace all the levels in your head. Assume it returns the right answer and ask only what you do with it.

If the same smaller question is asked again and again, save its answer. That's **memoization**, and ~@lru_cache~ does it for you. It's the doorway to dynamic programming.`,
  code: [
    { t: "Base case, smaller case", c: String.raw`def total(nums):
    if not nums:                       # base case
        return 0
    return nums[0] + total(nums[1:])   # first + the rest

print(total([4, 7, 1]))` },
    { t: "Why saving answers matters", c: String.raw`from functools import lru_cache

calls = 0
def slow(n):
    global calls
    calls += 1
    return n if n < 2 else slow(n - 1) + slow(n - 2)

@lru_cache(None)
def quick(n):
    return n if n < 2 else quick(n - 1) + quick(n - 2)

print(slow(20), "took", calls, "calls")
print(quick(20), "took", quick.cache_info().misses, "calls")` },
  ],
  spot: ["The data is nested: trees, folders, brackets.", "The answer for n is easy once you have the answer for something smaller."],
  cost: "Time: number of calls × work per call. Memory: the deepest pile of waiting calls.",
  traps: ["No base case, or one that's never reached, gives RecursionError.", "Forgetting ~return~ before the recursive call gives ~None~.", "Python stops at about 1,000 levels by default."],
  quiz: [
    { q: "What does the base case do?", o: ["Makes it faster", "Stops the calls", "Stores results"], a: 1, w: "Without it, the function would call itself until Python gives up." }],
  ex: { p: "Write ~flatten(items)~. The list may contain numbers and other lists, nested to any depth. Return one flat list.",
    starter: String.raw`def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            pass   # x is a smaller version of the same problem
        else:
            out.append(x)
    return out`,
    hint: "Trust it: ~flatten(x)~ gives a flat list. Add it with ~out.extend(...)~.",
    tests: [["flatten([1, [2, [3, 4]], 5])", "[1, 2, 3, 4, 5]"], ["flatten([])", "[]"], ["flatten([[[7]]])", "[7]"]],
    sol: String.raw`def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out` },
  lc: [[509, "Write it plain, then add lru_cache."], [231, "Divide by two until you can't."], [50, "Halve the power each time."], [24, "Swap two, then recurse on the rest."], [779, "Each symbol depends on its parent."]] });

lesson({ id: "tree-dfs", stage: 4, title: "Trees: depth first", mins: 40, viz: "treedfs",
  hook: "Every branch of a tree is itself a tree.",
  body: `A **binary tree** node has a value and up to two children, ~left~ and ~right~. The top node is the **root**, and nodes without children are **leaves**.

Because each child is the root of a smaller tree, recursion fits perfectly. Most tree problems have the same shape: handle the empty tree, ask the left side, ask the right side, combine.

**Depth-first search** goes all the way down one branch before trying the next. The only difference between the three orders is when you handle the node itself:
- **Preorder**: node, left, right. Used for copying a tree
- **Inorder**: left, node, right. Gives sorted order in a search tree
- **Postorder**: left, right, node. Used when a parent needs its children's answers first

When you're stuck, ask: "If both children already gave me their answers, what would I do with them?"`,
  code: [
    { t: "Ask left, ask right, combine", pre: "tree", c: String.raw`def depth(node):
    if node is None:
        return 0
    return 1 + max(depth(node.left), depth(node.right))

def add_up(node):
    if node is None:
        return 0
    return node.val + add_up(node.left) + add_up(node.right)

root = tree([8, 3, 10, 1, 6, None, 14])
print(depth(root), add_up(root))` },
    { t: "The three orders", pre: "tree", c: String.raw`def pre(n):
    return [n.val] + pre(n.left) + pre(n.right) if n else []

def ino(n):
    return ino(n.left) + [n.val] + ino(n.right) if n else []

def post(n):
    return post(n.left) + post(n.right) + [n.val] if n else []

root = tree([8, 3, 10, 1, 6, None, 14])
print("preorder ", pre(root))
print("inorder  ", ino(root))
print("postorder", post(root))` },
  ],
  spot: ["The input is ~root: Optional[TreeNode]~.", "The answer for a node depends on its subtrees: depth, sum, balance.", "Something about a path from root to leaf."],
  cost: "O(n) time. Memory O(height): log n for a balanced tree, n for a chain.",
  traps: ["Always handle ~node is None~ first.", "A leaf has **no** children. A node with one child isn't a leaf.", "Sometimes the best answer passes **through** a node while you return something else to the parent. Keep the best in an outer variable."],
  quiz: [
    { q: "You need each child's height before the parent's. Which order?", o: ["Preorder", "Inorder", "Postorder"], a: 2, w: "Postorder handles both children before the node." }],
  ex: { p: "Write ~count_leaves(root)~. It returns how many nodes have no children.", pre: "tree",
    starter: String.raw`def count_leaves(root):
    # empty tree? leaf? otherwise ask both sides
    pass`,
    hint: "Return 0 for ~None~, 1 when both children are ~None~, otherwise the sum of both sides.",
    tests: [["count_leaves(tree([8, 3, 10, 1, 6, None, 14]))", "3"], ["count_leaves(tree([5]))", "1"], ["count_leaves(None)", "0"], ["count_leaves(tree([1, 2]))", "1"]],
    sol: String.raw`def count_leaves(root):
    if root is None:
        return 0
    if root.left is None and root.right is None:
        return 1
    return count_leaves(root.left) + count_leaves(root.right)` },
  lc: [[104, "The first example above."], [226, "Swap the children, then recurse."], [100, "Walk both trees together."], [112, "Subtract on the way down."], [110, "Return the height, or -1 if unbalanced."], [543, "The best path may bend at any node."], [236, "Where do the two sides meet?"], [124, "Like diameter, with values and negatives."]] });

lesson({ id: "tree-bfs", stage: 4, title: "Trees: level by level", mins: 25, viz: "treebfs",
  hook: "Read the tree like a page: top row first, then the next.",
  body: `**Breadth-first search** visits all nodes at one depth before going deeper. A queue does the work: take a node from the front, add its children at the back.

The key trick is to know where one level ends. At the start of each round, the queue holds **exactly one level**. So read ~len(queue)~ first, then process just that many nodes. The children you add meanwhile belong to the next round.

Use level order when the question talks about rows, levels, the nearest leaf, or what you'd see from the side. The first leaf BFS meets is the closest one, so it can stop early.`,
  code: [
    { t: "One list per level", pre: "tree", c: String.raw`from collections import deque

def levels(root):
    if root is None:
        return []
    out = []
    queue = deque([root])
    while queue:
        row = []
        for _ in range(len(queue)):       # exactly this level
            node = queue.popleft()
            row.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        out.append(row)
    return out

print(levels(tree([8, 3, 10, 1, 6, None, 14])))` },
  ],
  spot: ["**Level**, **row**, **depth**, **right side view**.", "The nearest or minimum depth of something."],
  cost: "O(n) time. Memory O(width), up to about n/2 at the bottom row.",
  traps: ["~range(len(queue))~ is worked out once, before children are added. That's what makes it correct.", "Don't add ~None~ children to the queue."],
  quiz: [
    { q: "At the start of each while round, the queue holds:", o: ["All nodes", "One whole level", "Only leaves"], a: 1, w: "The previous round removed the old level and added all its children." }],
  ex: { p: "Write ~level_max(root)~. It returns a list with the largest value on each level, top to bottom.", pre: "tree",
    starter: String.raw`from collections import deque

def level_max(root):
    if root is None:
        return []
    out = []
    queue = deque([root])
    # process one level per round
    return out`,
    hint: "Copy the pattern from the example, but append ~max(row)~ where it appends ~row~.",
    tests: [["level_max(tree([1, 3, 2, 5, 3, None, 9]))", "[1, 3, 9]"], ["level_max(None)", "[]"], ["level_max(tree([-4, -9]))", "[-4, -9]"]],
    sol: String.raw`from collections import deque

def level_max(root):
    if root is None:
        return []
    out = []
    queue = deque([root])
    while queue:
        row = []
        for _ in range(len(queue)):
            node = queue.popleft()
            row.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        out.append(max(row))
    return out` },
  lc: [[102, "The example above."], [637, "Average each row."], [111, "Stop at the first leaf."], [199, "The last node of each row."], [103, "Flip every second row."], [1161, "Track the best level."]] });

lesson({ id: "bst", stage: 4, title: "Binary search trees", mins: 30, viz: "bst",
  hook: "Binary search, built into the shape of the tree.",
  body: `A **binary search tree** follows one rule: everything in the left subtree is smaller than the node, and everything in the right subtree is larger.

So searching is a series of left/right decisions, each skipping a whole subtree. If the tree is balanced, that's O(log n). If you insert sorted numbers, the tree becomes one long chain and you're back to O(n). Type ~1 2 3 4 5~ in the visualizer to see it.

Two facts solve most problems:
- **Inorder traversal gives sorted order.** "The k-th smallest" is the k-th node visited
- **Every node has a range** it must fit in. Going left lowers the upper limit, going right raises the lower limit`,
  code: [
    { t: "Search and insert", pre: "tree", c: String.raw`def find(node, target):
    while node and node.val != target:
        node = node.left if target < node.val else node.right
    return node is not None

def insert(node, value):
    if node is None:
        return TreeNode(value)
    if value < node.val:
        node.left = insert(node.left, value)
    else:
        node.right = insert(node.right, value)
    return node

root = None
for v in [8, 3, 10, 6, 14]:
    root = insert(root, v)
print(find(root, 6), find(root, 7))` },
    { t: "Is it really a search tree?", pre: "tree", c: String.raw`def valid(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return True
    if not low < node.val < high:
        return False
    return (valid(node.left, low, node.val) and
            valid(node.right, node.val, high))

print(valid(tree([8, 3, 10, 1, 6])))
print(valid(tree([8, 3, 10, None, 9])))   # 9 is left of 8` },
  ],
  spot: ["The problem says BST. Its order is nearly always the key.", "K-th smallest, closest value, or range in a tree."],
  cost: "Search, insert, delete O(height): O(log n) balanced, O(n) worst case.",
  traps: ["Checking only that ~left < node < right~ for direct children isn't enough. The second example shows why.", "Python has no built-in BST. In practice, use a sorted list with ~bisect~."],
  quiz: [
    { q: "Which traversal of a BST comes out sorted?", o: ["Preorder", "Inorder", "Postorder"], a: 1, w: "Left (smaller), node, right (larger)." }],
  ex: { p: "Write ~closest(root, target)~. It returns the value in the BST nearest to ~target~. Walk down once, without visiting every node. There are no ties in the tests.", pre: "tree",
    starter: String.raw`def closest(root, target):
    best = root.val
    node = root
    while node:
        # update best, then choose a side
        break
    return best`,
    hint: "Compare ~abs(node.val - target)~ with ~abs(best - target)~. Then go left if ~target < node.val~, else right.",
    tests: [["closest(tree([8, 3, 12, 1, 6]), 7.4)", "8"], ["closest(tree([8, 3, 12, 1, 6]), 5)", "6"], ["closest(tree([8, 3, 12, 1, 6]), 100)", "12"], ["closest(tree([8, 3, 12, 1, 6]), 0)", "1"]],
    sol: String.raw`def closest(root, target):
    best = root.val
    node = root
    while node:
        if abs(node.val - target) < abs(best - target):
            best = node.val
        node = node.left if target < node.val else node.right
    return best` },
  lc: [[700, "The search loop above."], [701, "The insert function above."], [108, "The middle item becomes the root."], [98, "Pass a range down."], [230, "Inorder, stop at k."], [235, "The first node between p and q."]] });

lesson({ id: "heap", stage: 4, title: "Heaps", mins: 30, viz: "heap",
  hook: "An emergency room: the most urgent goes first, whenever they came.",
  body: `A **heap** always gives you the smallest item fast. It doesn't keep everything sorted, which would be wasted work. It only promises that each parent is no larger than its children, so the smallest is always on top.

It's a complete tree stored in a plain list. The children of index ~i~ are at ~2i + 1~ and ~2i + 2~. Adding an item puts it at the end and lets it **bubble up**. Removing the top moves the last item up and lets it **sink down**. Both are O(log n).

In Python, use ~heapq~ on a normal list. It's a **min**-heap. For a **max**-heap, the trick that works everywhere is to push negative numbers.

**The top-k trick:** to keep the k largest items, use a **min**-heap of size k. The top is the weakest of your best. When something better arrives, the weakest leaves.`,
  code: [
    { t: "heapq in practice", c: String.raw`import heapq

heap = [9, 4, 7, 1]
heapq.heapify(heap)              # O(n)
heapq.heappush(heap, 3)
print(heapq.heappop(heap))       # smallest
print(heap[0])                   # peek

jobs = [(2, "email"), (1, "fix bug"), (3, "lunch")]
heapq.heapify(jobs)              # tuples compare by first item
print(heapq.heappop(jobs))` },
    { t: "Keep the k largest", c: String.raw`import heapq

def k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)      # drop the weakest
    return sorted(heap, reverse=True)

print(k_largest([5, 12, 3, 20, 8, 15], 3))` },
  ],
  spot: ["**K largest**, **k closest**, **k most frequent**.", "Repeatedly take the smallest or largest while new items arrive.", "Merge several sorted lists."],
  cost: "Push and pop O(log n). Peek O(1). heapify O(n). Top k from n items O(n log k).",
  traps: ["A heap list isn't sorted. Only ~heap[0]~ is guaranteed.", "For a max-heap with negatives, flip the sign again when you pop.", "Tied tuples compare the next field. Add a counter if that field can't be compared."],
  quiz: [
    { q: "You want the 10 largest of a million numbers. Use:", o: ["A max-heap of a million", "A min-heap of size 10", "A stack"], a: 1, w: "The smallest of your ten sits on top, ready to be replaced. O(n log 10)." }],
  ex: { p: "Write ~join_ropes(lengths)~. Joining two ropes costs the sum of their lengths. Return the lowest total cost to join all ropes into one.",
    starter: String.raw`import heapq

def join_ropes(lengths):
    heap = lengths[:]
    heapq.heapify(heap)
    cost = 0
    # while there are two ropes: join the two shortest
    return cost`,
    hint: "Pop two, add their sum to ~cost~, and push the sum back.",
    tests: [["join_ropes([4, 3, 2, 6])", "29"], ["join_ropes([5])", "0"], ["join_ropes([1, 1, 1, 1])", "8"]],
    sol: String.raw`import heapq

def join_ropes(lengths):
    heap = lengths[:]
    heapq.heapify(heap)
    cost = 0
    while len(heap) > 1:
        joined = heapq.heappop(heap) + heapq.heappop(heap)
        cost += joined
        heapq.heappush(heap, joined)
    return cost` },
  lc: [[1046, "A max-heap with negative numbers."], [703, "Keep a heap of size k."], [215, "The second example above."], [347, "Count, then top k by count."], [973, "Compare squared distances."], [621, "Always run the most frequent task."], [23, "A heap of the front nodes."], [295, "Two heaps, back to back."]] });

lesson({ id: "trie", stage: 4, title: "Tries", mins: 25, viz: "trie",
  hook: "How a keyboard can guess the word you're typing.",
  body: `A **trie** (say "try") stores words as paths. Words with the same beginning share the same path, so ~car~, ~card~ and ~care~ share c → a → r.

Each node is a small dictionary from a letter to the next node, plus a mark that says "a word ends here". Without that mark you couldn't tell whether ~car~ is a word or only the start of ~card~.

Looking up a word takes one step per letter, no matter how many words are stored. And a trie quickly answers a question a set can't: **does anything start with this?**`,
  code: [
    { t: "A trie from plain dictionaries", c: String.raw`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})   # go there, create if missing
        node["#"] = True                     # a word ends here

    def walk(self, text):
        node = self.root
        for ch in text:
            if ch not in node:
                return None
            node = node[ch]
        return node

t = Trie()
for w in ("car", "card", "dog"):
    t.insert(w)

print(t.walk("ca") is not None)       # something starts with ca
print("#" in t.walk("ca"))            # but "ca" isn't a word
print("#" in t.walk("car"))` },
  ],
  spot: ["**Prefix**, **starts with**, autocomplete.", "Searching a letter grid for many words at once."],
  cost: "Insert and search O(length of the word). Memory: up to one node per letter stored.",
  traps: ["Forgetting the end mark makes every prefix look like a word.", "If you only need exact words, a set is simpler."],
  quiz: [
    { q: "After inserting only ~card~, does ~car~ count as a word?", o: ["Yes, the path exists", "No, there's no end mark"], a: 1, w: "The path exists, but nothing marks a word ending at r." }],
  ex: { p: "Write ~suggest(words, prefix)~. It returns all words that start with the prefix, sorted. The trie is built for you. Walk to the prefix and collect everything below it.",
    starter: String.raw`def suggest(words, prefix):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["#"] = True
    # 1. walk down the prefix (return [] if it breaks)
    # 2. collect every word below with a recursive function
    return None`,
    hint: "~collect(node, text)~: if ~'#'~ is in the node, save ~text~. For every other letter, call ~collect(node[ch], text + ch)~.",
    tests: [["suggest(['car', 'card', 'dog', 'cat'], 'ca')", "['car', 'card', 'cat']"], ["suggest(['dog'], 'x')", "[]"], ["suggest(['a', 'ab'], 'a')", "['a', 'ab']"]],
    sol: String.raw`def suggest(words, prefix):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["#"] = True
    node = root
    for ch in prefix:
        if ch not in node:
            return []
        node = node[ch]
    found = []
    def collect(node, text):
        if "#" in node:
            found.append(text)
        for ch in node:
            if ch != "#":
                collect(node[ch], text + ch)
    collect(node, prefix)
    return sorted(found)` },
  lc: [[14, "A warm-up on prefixes. No trie needed."], [208, "The class above."], [648, "Stop at the first end mark."], [211, "A dot means try every child."], [212, "Trie plus grid search. Do this after the graph lessons."]] });
