lesson({ id: "backtracking", stage: 5, title: "Backtracking",
  about: "Building every subset, combination or ordering, and cutting off dead ends.", mins: 40, viz: "subsets",
  body: `Some problems really do want you to try everything, like all the subsets of a list or every way to fill a board. With *backtracking* you build one answer a choice at a time, and undo each choice before you try the next.

The code nearly always has these three steps:
- Choose something and add it to the current path
- Call the function again to make the next choice
- Undo it, so the path is clean for the next option

It helps to picture a tree where each level is a choice and each path down from the top is one possible answer. Your code walks through that tree depth first.

This is slow, since there are 2ⁿ subsets of n items and n! ways to order them. You can save a lot of time by giving up on a path as soon as you know it can't work, which is called *pruning*. For example, if all the numbers are positive and your sum is already too big, there's no point adding more.`,
  code: [
    { t: "All subsets", c: String.raw`def subsets(nums):
    out = []
    path = []

    def explore(i):
        if i == len(nums):
            out.append(path[:])     # save a copy
            return
        path.append(nums[i])        # choose to take it
        explore(i + 1)
        path.pop()                  # undo
        explore(i + 1)              # and try without it

    explore(0)
    return out

print(subsets([1, 2, 3]))` },
    { t: "Combinations that reach a target, with pruning", c: String.raw`def combos(coins, target):
    coins.sort()
    out, path = [], []

    def explore(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, len(coins)):
            if coins[i] > left:
                break               # prune: all later ones are bigger
            path.append(coins[i])
            explore(i, left - coins[i])   # i again: reuse allowed
            path.pop()

    explore(0, target)
    return out

print(combos([2, 3, 5], 8))` },
  ],
  spot: ["All possible, every combination, generate.", "Small limits, such as n up to about 15 or 20.", "Puzzles: queens, sudoku, word search."],
  cost: "Subsets O(n × 2ⁿ). Permutations O(n × n!). Memory O(depth) beside the output.",
  traps: ["~out.append(path)~ saves the same list every time, and it ends up empty. Save ~path[:]~.", "Every ~append~ needs a matching ~pop~ after the call.", "For duplicates in the input, sort and skip equal neighbours on the same level."],
  quiz: [
    { q: "How many subsets does a list of 4 different items have?", o: ["8", "16", "24"], a: 1, w: "Each item is in or out: 2 × 2 × 2 × 2 = 16." }],
  ex: { p: "Write ~pin_codes(digits, length)~. It returns all codes of the given length using the characters in ~digits~. Characters may repeat. Codes come out in the order of ~digits~.",
    starter: String.raw`def pin_codes(digits, length):
    out = []
    path = []

    def explore():
        # long enough? save it. otherwise choose, explore, undo
        pass

    explore()
    return out`,
    hint: "When ~len(path) == length~, append ~\"\".join(path)~ and return. Otherwise loop over ~digits~.",
    tests: [["pin_codes('12', 2)", "['11', '12', '21', '22']"], ["pin_codes('7', 3)", "['777']"], ["len(pin_codes('0123', 3))", "64"]],
    sol: String.raw`def pin_codes(digits, length):
    out = []
    path = []

    def explore():
        if len(path) == length:
            out.append("".join(path))
            return
        for d in digits:
            path.append(d)
            explore()
            path.pop()

    explore()
    return out` },
  lc: [[78, "The first example above."], [77, "Pass a start index to avoid repeats."], [46, "Track which items are used."], [39, "The second example above."], [22, "Prune when closing outnumbers opening."], [17, "One level per digit."], [79, "Mark a cell, explore, unmark it."], [51, "Sets for columns and diagonals."]] });

lesson({ id: "graph-dfs", stage: 5, title: "Graphs: explore and count",
  about: "Storing a graph, visiting every node once, and counting islands.", mins: 40, viz: "islands",
  body: `Cities and the roads between them make a *graph*, and so do people and their friendships. The things are called *nodes* and the connections are called *edges*. An edge can go one way, like following someone, or both ways, like being friends.

Most problems give you a list of edges. The first thing to do is turn it into an *adjacency list*, a dictionary that gives you the neighbours of each node.

After that you can explore it. Depth-first search goes as far as it can and then comes back, the same as on a tree. The difference is that a graph can have loops, so you need a ~visited~ set to stop you going around in circles.

A grid is a graph too. Each cell is a node, and its neighbours are the cells above, below, left and right of it.

To count separate groups, loop over all the nodes. When you find one you haven't visited, that's a new group, so add one to the count and explore the whole group before you carry on.`,
  code: [
    { t: "Build the graph, then explore", c: String.raw`from collections import defaultdict

edges = [("A", "B"), ("B", "C"), ("D", "E")]
graph = defaultdict(list)
for a, b in edges:
    graph[a].append(b)
    graph[b].append(a)        # both ways: undirected

def explore(node, visited):
    visited.add(node)
    for other in graph[node]:
        if other not in visited:
            explore(other, visited)
    return visited

print(sorted(explore("A", set())))

groups, visited = 0, set()
for node in list(graph):
    if node not in visited:
        groups += 1
        explore(node, visited)
print("separate groups:", groups)` },
    { t: "Count islands in a grid", c: String.raw`def islands(grid):
    rows, cols = len(grid), len(grid[0])
    seen = set()

    def sink(r, c):
        if not (0 <= r < rows and 0 <= c < cols):
            return                       # off the map
        if grid[r][c] == 0 or (r, c) in seen:
            return                       # water, or been here
        seen.add((r, c))
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1 and (r, c) not in seen:
                count += 1
                sink(r, c)
    return count

print(islands([[1, 1, 0], [0, 0, 0], [1, 0, 1]]))` },
  ],
  spot: ["Connected, group, region, reachable.", "A grid with land and water, colours or walls."],
  cost: "O(nodes + edges). For a grid, O(rows × columns).",
  traps: ["Mark a node visited *when you enter it*, not after its neighbours.", "Check the borders before reading ~grid[r][c]~. Negative indexes don't crash in Python; they wrap around.", "Very large grids can hit the recursion limit. Use your own stack or BFS."],
  quiz: [
    { q: "Why does DFS on a graph need a visited set when a tree doesn't?", o: ["Graphs are bigger", "Graphs can have loops", "It's faster"], a: 1, w: "Without it, A → B → A → B would never end." }],
  ex: { p: "Write ~biggest_island(grid)~. It returns the number of cells in the largest group of 1s connected up, down, left or right. Return 0 if there are none.",
    starter: String.raw`def biggest_island(grid):
    rows, cols = len(grid), len(grid[0])
    seen = set()

    def size(r, c):
        # return how many cells this island has from here
        return 0

    return max(size(r, c) for r in range(rows) for c in range(cols))`,
    hint: "Return 0 for off the map, water or seen. Otherwise mark it and return 1 plus the sizes in all four directions.",
    tests: [["biggest_island([[1, 1, 0], [0, 1, 0], [1, 0, 1]])", "3"], ["biggest_island([[0, 0]])", "0"], ["biggest_island([[1, 1], [1, 1]])", "4"]],
    sol: String.raw`def biggest_island(grid):
    rows, cols = len(grid), len(grid[0])
    seen = set()

    def size(r, c):
        if not (0 <= r < rows and 0 <= c < cols):
            return 0
        if grid[r][c] == 0 or (r, c) in seen:
            return 0
        seen.add((r, c))
        return 1 + size(r + 1, c) + size(r - 1, c) + size(r, c + 1) + size(r, c - 1)

    return max(size(r, c) for r in range(rows) for c in range(cols))` },
  lc: [[1971, "Build the graph and explore from the source."], [733, "Your first grid DFS."], [200, "The second example above."], [695, "The exercise you just did."], [547, "The input is a table, not an edge list."], [133, "Dictionary from old node to new node."], [417, "Start from the oceans and go uphill."]] });

lesson({ id: "graph-bfs", stage: 5, title: "Shortest path with BFS",
  about: "Finding the fewest steps when every step costs the same.", mins: 35, viz: "bfsgrid",
  body: `If every step costs the same, breadth-first search finds the shortest path. It visits everything one step away, then everything two steps away, and so on, so the first time it reaches the goal there can't be a shorter way. Depth-first search might get there by a long route first.

The code is the same queue you used for trees, plus a ~visited~ set. Either store the distance next to each position, or go through the queue one level at a time.

Some problems have several starting points. Put them all in the queue before you begin, and each cell will end up with the distance to the start that's nearest to it. This is called multi-source BFS.

You won't always be told that something is a graph. In a puzzle, each arrangement of the pieces can be a node and each legal move an edge, so if a problem asks for the fewest moves, think of BFS.`,
  code: [
    { t: "Fewest steps through a maze", c: String.raw`from collections import deque

def fewest_steps(maze):
    rows, cols = len(maze), len(maze[0])
    queue = deque([(0, 0, 0)])           # row, column, steps
    visited = {(0, 0)}
    while queue:
        r, c, steps = queue.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return steps
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and maze[nr][nc] == "."
                    and (nr, nc) not in visited):
                visited.add((nr, nc))    # mark when adding
                queue.append((nr, nc, steps + 1))
    return -1

print(fewest_steps(["..#",
                    ".#.",
                    "..."]))` },
  ],
  spot: ["Fewest steps, moves or changes, where each costs the same.", "Something spreads each minute: fire, rot, infection."],
  cost: "O(nodes + edges) time and memory.",
  traps: ["Mark visited when you *add* to the queue, not when you remove. Otherwise the same cell is added many times.", "If steps have different costs, BFS gives wrong answers. Use Dijkstra."],
  quiz: [
    { q: "Why is the first arrival in BFS the shortest?", o: ["Queues are fast", "Everything nearer has already been visited", "It checks all paths"], a: 1, w: "BFS finishes all cells at distance d before any at distance d + 1." }],
  ex: { p: "Write ~fewest_ops(start, goal)~. You may add 1 or double the number. Return the fewest operations to get from ~start~ to ~goal~ (start ≤ goal). Never go above the goal.",
    starter: String.raw`from collections import deque

def fewest_ops(start, goal):
    queue = deque([(start, 0)])
    visited = {start}
    while queue:
        value, steps = queue.popleft()
        # reached the goal? otherwise add the two next values
    return -1`,
    hint: "The neighbours of ~value~ are ~value + 1~ and ~value * 2~. Skip any above ~goal~ or already visited.",
    tests: [["fewest_ops(2, 9)", "3"], ["fewest_ops(5, 5)", "0"], ["fewest_ops(1, 100)", "8"]],
    sol: String.raw`from collections import deque

def fewest_ops(start, goal):
    queue = deque([(start, 0)])
    visited = {start}
    while queue:
        value, steps = queue.popleft()
        if value == goal:
            return steps
        for nxt in (value + 1, value * 2):
            if nxt <= goal and nxt not in visited:
                visited.add(nxt)
                queue.append((nxt, steps + 1))
    return -1` },
  lc: [[1091, "The maze example, with 8 directions."], [994, "All rotten oranges start in the queue."], [542, "Start from every zero at once."], [752, "Each lock position is a node."], [127, "Words are nodes, one letter apart."]] });

lesson({ id: "topological-sort", stage: 5, title: "Topological sort",
  about: "Ordering tasks when some must come before others.", mins: 30, viz: "topo",
  body: `You have a list of tasks, and some of them have to be done before others. You want an order that works, if there is one.

Draw an arrow from each task to the ones that depend on it. Then count how many arrows come in to each task. This is called its *in-degree*, and it tells you how many things the task is still waiting for.

Then keep doing this:
- Take any task with an in-degree of 0, since nothing is holding it up
- Do it, and take one off the in-degree of every task that depended on it
- If any of those are now 0, they're ready too

If you get through all the tasks, you've found an order that works. If you run out of ready tasks before that, the ones left over are waiting for each other in a cycle, and there's no order that works. This method is called Kahn's algorithm.`,
  code: [
    { t: "Find an order, or discover there is none", c: String.raw`from collections import defaultdict, deque

def order(tasks, rules):
    """rules: (before, after) pairs"""
    unlocks = defaultdict(list)
    waiting = {t: 0 for t in tasks}
    for before, after in rules:
        unlocks[before].append(after)
        waiting[after] += 1

    ready = deque(t for t in tasks if waiting[t] == 0)
    done = []
    while ready:
        task = ready.popleft()
        done.append(task)
        for other in unlocks[task]:
            waiting[other] -= 1
            if waiting[other] == 0:
                ready.append(other)
    return done if len(done) == len(tasks) else None

print(order(["shoes", "socks", "shirt", "tie"],
            [("socks", "shoes"), ("shirt", "tie")]))
print(order(["a", "b"], [("a", "b"), ("b", "a")]))` },
  ],
  spot: ["Prerequisite, depends on, before, build order.", "Detect a cycle in a graph with directions."],
  cost: "O(nodes + edges).",
  traps: ["Check the direction. LeetCode's ~[a, b]~ often means b comes *before* a.", "Include nodes that appear in no rule. They're ready from the start."],
  quiz: [
    { q: "There are tasks left but none has in-degree 0. What does that mean?", o: ["You're done", "There's a cycle", "Start again"], a: 1, w: "Each remaining task waits for another remaining task." }],
  ex: { p: "Write ~rounds(n, rules)~. Tasks are 0 to n-1 and rules are (before, after) pairs. In each round you can do every ready task at once. Return the number of rounds, or -1 if it's impossible.",
    starter: String.raw`def rounds(n, rules):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for before, after in rules:
        unlocks[before].append(after)
        waiting[after] += 1
    ready = [t for t in range(n) if waiting[t] == 0]
    done = 0
    count = 0
    # each round: finish all of ready, collect the next ready list
    return count if done == n else -1`,
    hint: "~while ready~: add 1 to ~count~, build ~nxt = []~, process every task in ~ready~, then set ~ready = nxt~.",
    tests: [["rounds(4, [(0, 1), (0, 2), (1, 3), (2, 3)])", "3"], ["rounds(3, [])", "1"], ["rounds(2, [(0, 1), (1, 0)])", "-1"]],
    sol: String.raw`def rounds(n, rules):
    unlocks = [[] for _ in range(n)]
    waiting = [0] * n
    for before, after in rules:
        unlocks[before].append(after)
        waiting[after] += 1
    ready = [t for t in range(n) if waiting[t] == 0]
    done = 0
    count = 0
    while ready:
        count += 1
        nxt = []
        for t in ready:
            done += 1
            for other in unlocks[t]:
                waiting[other] -= 1
                if waiting[other] == 0:
                    nxt.append(other)
        ready = nxt
    return count if done == n else -1` },
  lc: [[1557, "Which nodes have in-degree 0?"], [207, "Can you finish every task?"], [210, "The example above. Watch the direction."], [2115, "Recipes wait for ingredients."], [802, "Reverse the arrows."]] });

lesson({ id: "union-find", stage: 5, title: "Union find",
  about: "Merging groups and checking whether two items are connected.", mins: 30, viz: "dsu",
  body: `Imagine connections between people coming in one at a time, and after each one you're asked whether two people are in the same group. Running a full search every time would be too slow.

With *union find*, every group has a leader. Each item points to a parent, and if you keep following the parents up you get to the leader.
- ~find(x)~ tells you the leader of x
- ~union(a, b)~ joins two groups by making one leader point to the other

If two items have the same leader, they're in the same group.

There are two small changes that make it almost O(1). While ~find~ is walking up, it can move the items it passes closer to the leader, which is called *path compression*. And when you join two groups, you hang the smaller one under the larger one.

You can also use it to find loops. If ~union(a, b)~ sees that both already have the same leader, then adding that edge makes a loop.`,
  code: [
    { t: "The whole thing in a few lines", c: String.raw`class Groups:
    def __init__(self, n):
        self.parent = list(range(n))    # everyone leads themselves
        self.size = [1] * n
        self.count = n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # shortcut
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False                # already together
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a              # smaller joins larger
        self.size[a] += self.size[b]
        self.count -= 1
        return True

g = Groups(5)
print(g.union(0, 1), g.union(1, 2), g.union(0, 2))
print("groups:", g.count)
print(g.find(0) == g.find(2), g.find(0) == g.find(4))` },
  ],
  spot: ["Groups that only ever merge.", "Which extra edge creates a cycle?", "Cheapest way to connect everything: sort edges, union them (Kruskal's algorithm)."],
  cost: "Almost O(1) per operation. Memory O(n).",
  traps: ["Connect the *leaders*, not the items themselves.", "Union find can't undo a merge."],
  quiz: [
    { q: "~find(3)~ and ~find(8)~ return the same number. That means:", o: ["3 points directly to 8", "They're in the same group", "There's a cycle"], a: 1, w: "The same leader means the same group." }],
  ex: { p: "Write ~extra_cables(n, cables)~. Computers are 0 to n-1. Return how many cables are unnecessary because their two ends were already connected.",
    starter: String.raw`def extra_cables(n, cables):
    parent = list(range(n))

    def find(x):
        # follow parents up to the leader
        return x

    extra = 0
    for a, b in cables:
        pass   # same leader? count it. otherwise connect the leaders
    return extra`,
    hint: "In ~find~: ~while parent[x] != x: x = parent[x]~. If the leaders differ, set ~parent[find(a)] = find(b)~.",
    tests: [["extra_cables(4, [(0, 1), (1, 2), (0, 2), (2, 3)])", "1"], ["extra_cables(3, [])", "0"], ["extra_cables(3, [(0, 1), (0, 1), (1, 0)])", "2"]],
    sol: String.raw`def extra_cables(n, cables):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    extra = 0
    for a, b in cables:
        a, b = find(a), find(b)
        if a == b:
            extra += 1
        else:
            parent[a] = b
    return extra` },
  lc: [[990, "Union the equals first, then check the rest."], [684, "The edge whose ends already share a leader."], [1319, "Count spare cables and groups."], [721, "Emails are the items."], [1584, "Sort edges by cost, then union."]] });

lesson({ id: "dijkstra", stage: 5, title: "Dijkstra's algorithm",
  about: "Finding the cheapest path when edges have different costs.", mins: 35, viz: "dijkstra",
  body: `When roads take different amounts of time, the path with the fewest roads isn't always the quickest. Three fast roads can beat one slow one.

*Dijkstra's algorithm* is breadth-first search with a heap where the queue was. You always carry on from the place that's cheapest to reach so far.

Say the cheapest place in the heap costs 7. Every other route to it goes through some place that already costs 7 or more, and as long as no road has a negative cost, going further can't make it cheaper. So 7 has to be the final answer for that place.

Each time you take a place out, look at its neighbours. If it's cheaper to reach one of them through here than any way you've found before, save the new cost and push it onto the heap. The old entry stays in there too, so skip it when it comes out.`,
  code: [
    { t: "Cheapest cost to every place", c: String.raw`import heapq

def cheapest(graph, start):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        cost, place = heapq.heappop(heap)
        if cost > best[place]:
            continue                      # an old, worse entry
        for other, price in graph[place]:
            total = cost + price
            if total < best.get(other, float("inf")):
                best[other] = total
                heapq.heappush(heap, (total, other))
    return best

graph = {
    "A": [("B", 4), ("C", 1)],
    "B": [("D", 1)],
    "C": [("B", 2), ("D", 7)],
    "D": [],
}
print(cheapest(graph, "A"))` },
  ],
  spot: ["Cheapest, fastest or least effort path with different costs.", "The cost of a path can only grow as it gets longer."],
  cost: "O(edges × log nodes).",
  traps: ["It fails with negative costs. Bellman-Ford handles those.", "Put the cost *first* in the tuple, or the heap sorts by name."],
  quiz: [
    { q: "All edges cost 1. What's the simplest correct choice?", o: ["Dijkstra", "BFS", "DFS"], a: 1, w: "With equal costs, BFS already finds the shortest path and needs no heap." }],
  ex: { p: "Write ~travel_time(roads, start, goal)~. Each road is (a, b, minutes) and works *both ways*. Return the fewest minutes, or -1 if the goal can't be reached.",
    starter: String.raw`import heapq
from collections import defaultdict

def travel_time(roads, start, goal):
    graph = defaultdict(list)
    for a, b, minutes in roads:
        graph[a].append((b, minutes))
        graph[b].append((a, minutes))
    best = {start: 0}
    heap = [(0, start)]
    # Dijkstra: return the cost when goal comes off the heap
    return -1`,
    hint: "Follow the example. Right after popping, ~if place == goal: return cost~.",
    tests: [["travel_time([('A','B',5), ('B','C',5), ('A','C',20)], 'A', 'C')", "10"], ["travel_time([('A','B',5)], 'B', 'A')", "5"], ["travel_time([('A','B',5)], 'A', 'Z')", "-1"]],
    sol: String.raw`import heapq
from collections import defaultdict

def travel_time(roads, start, goal):
    graph = defaultdict(list)
    for a, b, minutes in roads:
        graph[a].append((b, minutes))
        graph[b].append((a, minutes))
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        cost, place = heapq.heappop(heap)
        if place == goal:
            return cost
        if cost > best[place]:
            continue
        for other, minutes in graph[place]:
            total = cost + minutes
            if total < best.get(other, float("inf")):
                best[other] = total
                heapq.heappush(heap, (total, other))
    return -1` },
  lc: [[743, "The example above, then take the max."], [1514, "Multiply, and keep the largest."], [1631, "The cost of a path is its worst step."], [787, "At most k stops. BFS by levels fits better."], [778, "The path cost is the highest cell."]] });
