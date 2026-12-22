lesson({ id: "dp-one", stage: 6, title: "Dynamic programming",
  about: "Saving answers to smaller problems, starting with one-dimensional DP.", mins: 45, viz: "robber",
  body: `Dynamic programming, or DP, sounds harder than it is. It's recursion where you save the answers so you don't work them out twice.

Say you're robbing a row of houses, but you can't rob two that are next to each other. At each house you can skip it and keep the best total you had at the house before. Or you can rob it and add the money to the best total from two houses back. That gives you ~best[i] = max(best[i-1], best[i-2] + money[i])~, and the code is that line in a loop.

Before you code a DP problem, try to answer these on paper:
- What does ~best[i]~ mean? You should be able to say it in one sentence
- What can I choose at step i?
- How do I get ~best[i]~ from smaller answers?
- Which answers do I already know at the start?

You can write it in two ways. *Top down* is normal recursion with ~@lru_cache~ on it, and *bottom up* fills in a table from the smallest answer to the largest. Most people find top down easier at first because it's closer to how you'd explain the problem, so start there.`,
  code: [
    { t: "Top down: recursion that remembers", c: String.raw`from functools import lru_cache

def rob(money):
    @lru_cache(None)
    def best(i):
        """Most money from houses 0..i"""
        if i < 0:
            return 0
        return max(best(i - 1),               # skip house i
                   best(i - 2) + money[i])    # take house i
    return best(len(money) - 1)

print(rob([2, 7, 9, 3, 1]))` },
    { t: "Bottom up, then with two variables", c: String.raw`def rob_table(money):
    best = [0, 0]                    # two empty houses in front
    for m in money:
        best.append(max(best[-1], best[-2] + m))
    print("table:", best)
    return best[-1]

def rob_small(money):
    two_back, one_back = 0, 0        # all we ever look at
    for m in money:
        two_back, one_back = one_back, max(one_back, two_back + m)
    return one_back

print(rob_table([2, 7, 9, 3, 1]), rob_small([2, 7, 9, 3, 1]))` },
  ],
  spot: ["How many ways, largest, smallest, is it possible.", "Each choice affects what you can choose later, so greedy fails.", "The plain recursion asks the same question many times."],
  cost: "Number of states × work per state. Here O(n) time and O(1) memory.",
  traps: ["Coding before you can say what ~best[i]~ means in a sentence.", "Wrong starting values. Check your table by hand for a tiny input.", "~lru_cache~ needs unchangeable arguments: pass indexes, not lists."],
  quiz: [
    { q: "You climb 1 or 2 stairs at a time. Ways to reach stair 5?", o: ["ways(4) + ways(3)", "ways(4) × 2", "5"], a: 0, w: "Your last move came from stair 4 or from stair 3, so add both." }],
  ex: { p: "Write ~cheapest_climb(cost)~. Standing on step i costs ~cost[i]~. From there you climb 1 or 2 steps. You may start on step 0 or 1. Return the lowest total cost to get past the last step.",
    starter: String.raw`def cheapest_climb(cost):
    # best[i] = lowest total paid to be standing on step i
    best = cost[:]
    for i in range(2, len(cost)):
        pass
    return min(best[-1], best[-2])`,
    hint: "You reached step i from i-1 or i-2: ~best[i] = cost[i] + min(best[i-1], best[i-2])~.",
    tests: [["cheapest_climb([10, 15, 20])", "15"], ["cheapest_climb([1, 100, 1, 1, 1, 100, 1, 1, 100, 1])", "6"], ["cheapest_climb([5, 3])", "3"]],
    sol: String.raw`def cheapest_climb(cost):
    best = cost[:]
    for i in range(2, len(cost)):
        best[i] = cost[i] + min(best[i - 1], best[i - 2])
    return min(best[-1], best[-2])` },
  lc: [[70, "The stairs from the quiz."], [746, "The exercise you just did."], [198, "The example above."], [213, "Solve twice: without the first, without the last."], [91, "Take one digit or two."], [139, "best[i]: can the first i letters be split?"], [300, "best[i]: the longest that ends at i."]] });

lesson({ id: "knapsack", stage: 6, title: "Knapsack problems",
  about: "Choosing items to reach a total, with and without reuse.", mins: 40, viz: "coins",
  body: `You have coins worth 1, 3 and 4, and you want to pay 6 with as few coins as possible. If you always grab the biggest coin you get 4 + 1 + 1, which is three coins. But 3 + 3 only needs two, so we need something better than grabbing the biggest.

Let ~best[a]~ be the fewest coins that add up to ~a~. Whatever the last coin was, call it ~c~, you had ~a - c~ before you added it. So ~best[a] = 1 + min(best[a - c])~, trying every coin.

Problems where you pick items to reach some limit are called *knapsack* problems. To write the code you need to know two things.

First, can you use an item more than once? If you can, like with coins, go through the amounts from small to large. If you can't, go from large to small, so the same item doesn't get counted twice.

Second, what are you looking for? Use ~min~ for the fewest items, ~max~ for the most value, ~+~ to count the ways, and ~or~ to check if it's possible at all. The loops are the same for all of them.`,
  code: [
    { t: "Fewest coins, reuse allowed", c: String.raw`def fewest_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                best[a] = min(best[a], best[a - c] + 1)
    print(best)
    return best[amount] if best[amount] < float("inf") else -1

print(fewest_coins([1, 3, 4], 6))` },
    { t: "Each item once: most value in the bag", c: String.raw`def best_value(items, limit):
    best = [0] * (limit + 1)
    for weight, value in items:
        for space in range(limit, weight - 1, -1):   # large to small
            best[space] = max(best[space],
                              best[space - weight] + value)
    return best[limit]

print(best_value([(1, 15), (3, 20), (4, 30)], 5))` },
  ],
  spot: ["Choose items to hit or stay under a total.", "Split numbers into two equal halves.", "The target number is small enough to loop over."],
  cost: "O(items × limit) time. O(limit) memory with one row.",
  traps: ["Looping small to large in the use-once version counts an item several times.", "Counting *combinations*: put the coin loop outside. Counting *orders*: put the amount loop outside."],
  quiz: [
    { q: "Each item can be used once. In which direction do you loop over space?", o: ["Small to large", "Large to small", "It doesn't matter"], a: 1, w: "Going down, ~best[space - weight]~ still belongs to the time before this item." }],
  ex: { p: "Write ~can_make(nums, target)~. All numbers are positive and each can be used *at most once*. Return True if some of them add up to exactly ~target~.",
    starter: String.raw`def can_make(nums, target):
    possible = [True] + [False] * target
    for x in nums:
        pass   # update possible from large to small
    return possible[target]`,
    hint: "~for t in range(target, x - 1, -1)~: if ~possible[t - x]~ is True, then ~possible[t]~ is too.",
    tests: [["can_make([3, 34, 4, 12, 5, 2], 9)", "True"], ["can_make([5], 10)", "False"], ["can_make([2, 4, 6], 7)", "False"], ["can_make([], 0)", "True"]],
    sol: String.raw`def can_make(nums, target):
    possible = [True] + [False] * target
    for x in nums:
        for t in range(target, x - 1, -1):
            if possible[t - x]:
                possible[t] = True
    return possible[target]` },
  lc: [[322, "The first example above."], [279, "The coins are 1, 4, 9, 16..."], [518, "Count combinations: coins outside."], [416, "The exercise with target = half the sum."], [494, "Turn plus and minus into a subset sum."]] });

lesson({ id: "dp-grid", stage: 6, title: "DP on grids and strings",
  about: "Filling a table for grid paths and for comparing two strings.", mins: 40, viz: "lcs",
  body: `Sometimes you need two numbers to describe where you are, and then your saved answers turn into a table. In a grid the two numbers are the row and the column. With two strings they're how far you've got in each one.

Take paths through a grid where you can only move right or down. You must have come into a cell from above or from the left, so ~ways[r][c] = ways[r-1][c] + ways[r][c-1]~.

For two strings, a common problem is the *longest common subsequence*. You're looking for the most letters that appear in both strings in the same order, and gaps are allowed. Let ~best[i][j]~ be the answer for the first ~i~ letters of one and the first ~j~ letters of the other.
- If the last two letters match, use them both and you get ~best[i-1][j-1] + 1~
- If they don't, leave out a letter from one word or the other and take ~max(best[i-1][j], best[i][j-1])~

The table has an extra row and column of zeros for the empty string. It means you don't have to check for the edges in your code. Spell-checkers and ~git diff~ use ideas very close to this one.`,
  code: [
    { t: "Longest common subsequence", c: String.raw`def common(a, b):
    rows, cols = len(a) + 1, len(b) + 1
    best = [[0] * cols for _ in range(rows)]
    for i in range(1, rows):
        for j in range(1, cols):
            if a[i - 1] == b[j - 1]:
                best[i][j] = best[i - 1][j - 1] + 1
            else:
                best[i][j] = max(best[i - 1][j], best[i][j - 1])
    for row in best:
        print(row)
    return best[-1][-1]

print(common("cart", "chat"))` },
    { t: "Count paths around obstacles", c: String.raw`def paths(grid):
    rows, cols = len(grid), len(grid[0])
    ways = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "#":
                continue                     # blocked: 0 ways
            if r == c == 0:
                ways[r][c] = 1
            else:
                up = ways[r - 1][c] if r else 0
                left = ways[r][c - 1] if c else 0
                ways[r][c] = up + left
    return ways[-1][-1]

print(paths(["...", ".#.", "..."]))` },
  ],
  spot: ["Two strings compared or changed into one another.", "Moving through a grid with a best or a count."],
  cost: "O(rows × columns) time. Memory can often shrink to one row.",
  traps: ["~[[0] * cols] * rows~ makes the same row many times. Use ~[[0] * cols for _ in range(rows)]~.", "Letter ~i~ of the word is ~a[i - 1]~ because of the extra zero row."],
  quiz: [
    { q: "The last letters match in LCS. Which cell do you use?", o: ["Above", "Left", "Diagonal, plus 1"], a: 2, w: "Both letters are used up, so go back one step in each word." }],
  ex: { p: "Write ~cheapest_path(grid)~. Start top left, move only right or down, and add up every number you step on. Return the lowest total at the bottom right.",
    starter: String.raw`def cheapest_path(grid):
    rows, cols = len(grid), len(grid[0])
    best = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            pass   # start cell? first row? first column? otherwise min
    return best[-1][-1]`,
    hint: "Use ~float('inf')~ for a missing neighbour, then ~grid[r][c] + min(up, left)~. The start cell is just ~grid[0][0]~.",
    tests: [["cheapest_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]])", "7"], ["cheapest_path([[5]])", "5"], ["cheapest_path([[1, 2, 3]])", "6"]],
    sol: String.raw`def cheapest_path(grid):
    rows, cols = len(grid), len(grid[0])
    best = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == c == 0:
                best[r][c] = grid[r][c]
                continue
            up = best[r - 1][c] if r else float("inf")
            left = best[r][c - 1] if c else float("inf")
            best[r][c] = grid[r][c] + min(up, left)
    return best[-1][-1]` },
  lc: [[62, "Paths without obstacles."], [64, "The exercise you just did."], [1143, "The first example above."], [5, "Grow outwards from each middle."], [72, "Insert, delete, replace: three neighbours."]] });

lesson({ id: "greedy", stage: 6, title: "Greedy",
  about: "Taking the best choice at each step, and checking that it's correct.", mins: 30, viz: "jump",
  body: `A *greedy* algorithm takes whatever looks best at each step and never goes back on it. When that works, the code is short and fast. When it doesn't, you get a wrong answer, like with the coins in the knapsack lesson.

So before you use it, you need a reason to believe it works. Imagine someone has a perfect solution that made a different choice at this step. If you could swap in your choice without making their solution any worse, greedy is safe.

Here's one where it works. You're jumping along a row, and each number is the furthest you can jump from that spot. You don't have to decide which jumps to make. Just keep track of the furthest spot you can reach, and if you ever get to a spot beyond that, you're stuck.

If you aren't sure about a greedy idea, write the slow version that tries everything as well, and compare the two on a lot of small random inputs.`,
  code: [
    { t: "Can you reach the end?", c: String.raw`def can_reach(jumps):
    farthest = 0
    for i, j in enumerate(jumps):
        if i > farthest:
            return False              # nobody can get here
        farthest = max(farthest, i + j)
    return True

print(can_reach([2, 3, 1, 1, 4]))
print(can_reach([3, 2, 1, 0, 4]))` },
    { t: "Best stretch of numbers (Kadane)", c: String.raw`def best_stretch(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)   # start fresh, or continue
        best = max(best, current)
    return best

print(best_stretch([-2, 1, -3, 4, -1, 2, 1, -5, 4]))` },
  ],
  spot: ["Sorting makes the best next choice obvious.", "One running value is enough to decide.", "DP works, but n is too large for it."],
  cost: "Usually O(n), or O(n log n) with sorting.",
  traps: ["Trusting greedy because it passes the samples.", "Sorting by the wrong thing. To fit in the most meetings, sort by *end* time, not by start or length."],
  quiz: [
    { q: "Which problem breaks with greedy?", o: ["Fewest coins from 1, 3, 4", "Farthest reachable position", "Most meetings in one room"], a: 0, w: "For 6, greedy uses 4 + 1 + 1, but 3 + 3 is better." }],
  ex: { p: "Write ~max_meetings(times)~. Each meeting is (start, end), and one may start exactly when another ends. Return the most meetings one person can attend.",
    starter: String.raw`def max_meetings(times):
    count = 0
    free_at = float("-inf")
    # sort by the right thing, then take every meeting that fits
    return count`,
    hint: "~sorted(times, key=lambda t: t[1])~. Take a meeting when ~start >= free_at~, then set ~free_at = end~.",
    tests: [["max_meetings([(1, 4), (2, 3), (3, 5), (0, 7)])", "2"], ["max_meetings([])", "0"], ["max_meetings([(1, 2), (2, 3), (3, 4)])", "3"]],
    sol: String.raw`def max_meetings(times):
    count = 0
    free_at = float("-inf")
    for start, end in sorted(times, key=lambda t: t[1]):
        if start >= free_at:
            count += 1
            free_at = end
    return count` },
  lc: [[455, "Sort both, feed the least greedy first."], [860, "Keep the small notes as long as you can."], [53, "The second example above."], [55, "The first example above."], [45, "Count when you must jump again."], [134, "If you run dry, no station before works either."], [763, "Know where each letter appears last."]] });

lesson({ id: "intervals", stage: 6, title: "Intervals",
  about: "Merging, inserting and counting overlapping ranges.", mins: 25, viz: "merge",
  body: `An interval is anything with a start and an end, like a meeting or a hotel booking. The problems are nearly always about which ones overlap.

Start by sorting them by their start. Then go through them in order, building up one group at a time. If the next interval starts before the current group ends, it's part of the group, and you may have to move the group's end. If it doesn't, that group is finished and you start a new one.

Two intervals overlap when ~a.start < b.end~ and ~b.start < a.end~. If that's hard to remember, think of when they don't overlap, which is when one of them ends before the other starts.

Check whether touching counts as overlapping. Some problems say 1-3 and 3-5 overlap and some say they don't, and that decides whether you write ~<~ or ~<=~.`,
  code: [
    { t: "Merge overlapping intervals", c: String.raw`def merge(times):
    times = sorted(times)
    out = [list(times[0])]
    for start, end in times[1:]:
        if start <= out[-1][1]:                # overlaps the group
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])           # new group
    return out

print(merge([[8, 10], [1, 3], [2, 6], [15, 18]]))` },
    { t: "How many rooms at once?", c: String.raw`def rooms_needed(times):
    events = []
    for start, end in times:
        events.append((start, 1))      # someone comes in
        events.append((end, -1))       # someone leaves
    events.sort()                      # at a tie, -1 comes first
    now = most = 0
    for _, change in events:
        now += change
        most = max(most, now)
    return most

print(rooms_needed([(0, 30), (5, 10), (15, 20), (10, 16)]))` },
  ],
  spot: ["Pairs of start and end.", "Overlap, merge, conflict, how many at the same time."],
  cost: "O(n log n) for sorting, then one O(n) pass.",
  traps: ["When merging, use ~max~ of both ends. The new interval may sit entirely inside the old one.", "Sort by start to merge. Sort by end to pick the most."],
  quiz: [
    { q: "The group is 1 to 9 and the next interval is 3 to 5. The new group end is:", o: ["5", "9", "14"], a: 1, w: "3 to 5 sits inside, and max(9, 5) = 9." }],
  ex: { p: "Write ~free_slots(busy, day_start, day_end)~. ~busy~ holds (start, end) meetings inside the day, maybe overlapping. Return the free gaps as (start, end) tuples.",
    starter: String.raw`def free_slots(busy, day_start, day_end):
    free = []
    cursor = day_start     # everything before this is handled
    for start, end in sorted(busy):
        pass
    return free`,
    hint: "If ~start > cursor~, there's a gap. Then ~cursor = max(cursor, end)~. Check for one last gap after the loop.",
    tests: [["free_slots([(10, 11), (13, 14)], 9, 17)", "[(9, 10), (11, 13), (14, 17)]"], ["free_slots([(9, 12), (10, 17)], 9, 17)", "[]"], ["free_slots([], 9, 17)", "[(9, 17)]"]],
    sol: String.raw`def free_slots(busy, day_start, day_end):
    free = []
    cursor = day_start
    for start, end in sorted(busy):
        if start > cursor:
            free.append((cursor, start))
        cursor = max(cursor, end)
    if cursor < day_end:
        free.append((cursor, day_end))
    return free` },
  lc: [[228, "A gentle start with ranges."], [56, "The first example above."], [57, "Before, overlapping, after."], [435, "Keep the most, remove the rest."], [452, "Sort by end, shoot at the end."], [986, "Two pointers over two calendars."]] });

lesson({ id: "bits", stage: 6, title: "Bit manipulation",
  about: "AND, OR, XOR and shifts, and the problems that use them.", mins: 25, viz: "xor",
  body: `A computer stores 13 as ~1101~, which is one 8, one 4, no 2 and one 1. You can work on those bits directly, and a few problems have a very short solution if you do.
- ~a & b~ is 1 only where both bits are 1
- ~a | b~ is 1 where at least one of them is 1
- ~a ^ b~, called XOR, is 1 where they're different
- ~a << 1~ doubles a number, and ~a >> 1~ halves it and rounds down

You'll use XOR the most. A number XOR itself is 0, a number XOR 0 doesn't change, and the order doesn't matter. So if every number in a list appears twice except one, you can XOR them all together. The pairs cancel out and you're left with the single one.

There are two more tricks that are good to know. ~n & 1~ tells you whether n is odd. ~n & (n - 1)~ removes the lowest 1 from n, so you can use it to count the 1s or to check whether a positive number is a power of two.`,
  code: [
    { t: "Look at the bits", c: String.raw`a, b = 13, 11
print(f"{a:04b}  a")
print(f"{b:04b}  b")
print(f"{a & b:04b}  and")
print(f"{a | b:04b}  or")
print(f"{a ^ b:04b}  xor")` },
    { t: "Three classic tricks", c: String.raw`def single(nums):
    left = 0
    for x in nums:
        left ^= x             # pairs cancel out
    return left

def count_ones(n):
    ones = 0
    while n:
        n &= n - 1            # remove the lowest 1
        ones += 1
    return ones

def power_of_two(n):
    return n > 0 and n & (n - 1) == 0

print(single([4, 1, 2, 1, 2]))
print(count_ones(13))
print(power_of_two(64), power_of_two(48))` },
  ],
  spot: ["Everything appears twice except one.", "O(1) memory where a set would be the easy answer.", "A small set of on/off choices, stored as one number."],
  cost: "Each operation O(1). Loops over bits O(number of bits), usually 32.",
  traps: ["Put brackets around bit tests: ~(n & 1) == 0~. Python reads it correctly without them, but C, Java and JavaScript don't.", "Python numbers have no 32-bit limit, so negatives need a mask such as ~& 0xFFFFFFFF~."],
  quiz: [
    { q: "What is ~7 ^ 7~?", o: ["0", "7", "14"], a: 0, w: "No bit differs, so every bit is 0." }],
  ex: { p: "Write ~bits_to_flip(a, b)~. It returns how many bits must change to turn ~a~ into ~b~ (both non-negative).",
    starter: String.raw`def bits_to_flip(a, b):
    # 1. which bits are different?
    # 2. how many of them are there?
    pass`,
    hint: "~a ^ b~ has a 1 at each position that differs. Count the ones in the result with the second trick above.",
    tests: [["bits_to_flip(1, 4)", "2"], ["bits_to_flip(7, 7)", "0"], ["bits_to_flip(0, 255)", "8"]],
    sol: String.raw`def bits_to_flip(a, b):
    diff = a ^ b
    ones = 0
    while diff:
        diff &= diff - 1
        ones += 1
    return ones` },
  lc: [[136, "The first trick above."], [191, "The second trick above."], [461, "The exercise you just did."], [338, "Use the answer for n // 2."], [190, "Shift out of one, into the other."], [371, "XOR adds, AND finds the carries."]] });

lesson({ id: "whats-next", stage: 6, title: "Mixed practice and next steps",
  about: "Mixed problems with no topic given, and how to keep practising.", mins: 30,
  body: `The problems below are mixed up on purpose, and nothing tells you which topic they're from. Before you write any code, try to say which pattern you'd use. You can look at the Cheat sheet page if you need to.

If you want a weekly plan, this one is realistic:
- 4 days of new problems, one or two a day, mostly Medium
- 2 days going back to problems you found hard
- 1 day off

When that starts to feel comfortable, practise the way an interview works. Set a timer for 35 minutes, turn off autocomplete and explain what you're doing out loud. Give the slow solution first and say what it costs, and then improve it.

LeetCode also has free contests every weekend, and they're good practice for working fast. If you only solve one problem in your first few, that's normal.

If you want a longer list of problems, try Grind 75 or the NeetCode roadmap, both on the Links page. Pick one of them and finish it.`,
  code: [
    { t: "Combine two tools: a dictionary and a list", c: String.raw`import random

class Bag:
    """add, remove and pick a random item, all in O(1)"""
    def __init__(self):
        self.items = []
        self.where = {}               # item -> its index

    def add(self, x):
        if x in self.where:
            return False
        self.where[x] = len(self.items)
        self.items.append(x)
        return True

    def remove(self, x):
        if x not in self.where:
            return False
        i, last = self.where.pop(x), self.items.pop()
        if x != last:                 # fill the hole with the last item
            self.items[i] = last
            self.where[last] = i
        return True

    def pick(self):
        return random.choice(self.items)

b = Bag()
b.add("a"); b.add("b"); b.add("c")
b.remove("a")
print(b.items, b.where)
print(b.pick() in ("b", "c"))` },
  ],
  traps: ["Doing only Easy problems for months. Move to Medium while it still feels slightly too early.", "Copying solutions to raise your count. You won't remember them."],
  quiz: [
    { q: "Shortest path, every step costs the same:", o: ["DFS", "BFS", "Dijkstra"], a: 1, w: "Equal costs means BFS." },
    { q: "Longest substring with at most two different letters:", o: ["Sliding window", "Heap", "Binary search"], a: 0, w: "Longest plus substring plus a rule: window." },
    { q: "All ways to place brackets correctly:", o: ["Greedy", "Backtracking", "Two pointers"], a: 1, w: "Generate all: choose, explore, undo." }],
  ex: { p: "No hints in the title this time. Write ~busiest_hour(visits, window)~. ~visits~ is an unsorted list of times in minutes. Return the largest number of visits that fit in any stretch where the last visit is *less than* ~window~ minutes after the first. The list may be long.",
    starter: String.raw`def busiest_hour(visits, window):
    # which pattern is this?
    pass`,
    hint: "Sort first. Then use a sliding window: while ~visits[right] - visits[left] >= window~, move ~left~.",
    tests: [["busiest_hour([5, 70, 10, 62, 64, 200], 60)", "4"], ["busiest_hour([], 60)", "0"], ["busiest_hour([0, 60, 120], 60)", "1"], ["busiest_hour(list(range(50000)), 60)", "60"]],
    sol: String.raw`def busiest_hour(visits, window):
    visits = sorted(visits)
    left = 0
    best = 0
    for right in range(len(visits)):
        while visits[right] - visits[left] >= window:
            left += 1
        best = max(best, right - left + 1)
    return best` },
  lc: [[13, "What if a smaller symbol comes first?"], [73, "Remember rows and columns before you erase."], [54, "Shrink four borders."], [48, "Flip along the diagonal, then mirror."], [36, "Three groups of sets."], [380, "The example above."], [981, "Dictionary plus binary search."], [853, "Sort, then compare arrival times."], [4, "Binary search for the cut. Very hard, and optional."]] });
