lesson({ id: "sorting", stage: 2, title: "Sorting",
  about: "How merge sort works, and sorting by any rule with Python's key.", mins: 30, viz: "sort",
  body: `In real code you'll call ~sorted(nums)~ or ~nums.sort()~, which take O(n log n). It's still worth knowing what happens inside, because other algorithms borrow the same ideas.

*Insertion sort* is how most people sort a hand of cards. You take the next card and slide it left until it's in the right place. It's easy to write but takes O(n²).

*Merge sort* cuts the list in half, sorts each half, and then merges them by taking the smaller front item each time. You can halve a list about log n times, and merging costs n at each level, so the total is O(n log n). You can switch between the two sorts in the figure.

In problems you'll mostly sort by a key, with ~sorted(items, key=...)~. The key is a function that says what to compare. If you want to sort by two things, return a tuple, and put a minus sign in front of a number to sort it from high to low.`,
  code: [
    { t: "Sort by a rule", c: String.raw`players = [("Asha", 50), ("Ben", 72), ("Chen", 50)]

print(sorted(players, key=lambda p: p[1]))          # low to high
print(sorted(players, key=lambda p: (-p[1], p[0]))) # high first, then name

words = ["pear", "fig", "banana"]
words.sort(key=len, reverse=True)                    # changes the list itself
print(words)` },
    { t: "Merge sort from scratch", c: String.raw`def merge_sort(nums):
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])

    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 9, 1, 6]))` },
  ],
  spot: ["The original order doesn't matter for the answer.", "You want equal or close values next to each other."],
  cost: "Built-in sort O(n log n) time. ~sorted~ uses O(n) memory for the new list.",
  traps: ["~nums.sort()~ returns ~None~. Don't write ~nums = nums.sort()~.", "If the problem asks for original indexes, sort pairs such as ~(value, index)~."],
  quiz: [
    { q: "How do you sort by score high to low, with ties in name order?", o: ["~key=lambda p: (p.score, p.name)~", "~key=lambda p: (-p.score, p.name)~", "~reverse=True~"], a: 1, w: "The minus sign flips only the score. ~reverse=True~ would flip the names too." }],
  ex: { p: "Write ~merge(a, b)~. Both lists are already sorted. Return one sorted list *without* calling sort.",
    starter: String.raw`def merge(a, b):
    out = []
    i = j = 0
    # take the smaller front item while both lists have some left
    return out`,
    hint: "When one list runs out, add everything that remains in the other: ~out + a[i:] + b[j:]~.",
    tests: [["merge([1, 4, 6], [2, 3, 9])", "[1, 2, 3, 4, 6, 9]"], ["merge([], [5])", "[5]"], ["merge([1, 1], [1])", "[1, 1, 1]"]],
    sol: String.raw`def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]` },
  lc: [[912, "Write merge sort yourself."], [1636, "Sort with a tuple key."], [977, "Sort first, then find the O(n) way from both ends."], [75, "Only three values. Try one pass."], [179, "Compare a+b with b+a as text."]] });

lesson({ id: "two-pointers", stage: 2, title: "Two pointers",
  about: "Moving two indexes through a list to avoid a nested loop.", mins: 30, viz: "twoptr",
  body: `Say you have a sorted list and you need two numbers that add up to 14. Put one finger on the smallest number and one on the largest.

If the sum is too small, you have to move the left finger to the right, since that's the only way to make it bigger. If the sum is too big, you move the right finger to the left. Every move rules out one number for good, so you're done in fewer than n moves. The two nested loops you'd write otherwise take O(n²).

There are two ways to set it up:
- Starting at both ends and moving in works for pairs in sorted data, palindromes and the widest container
- Starting at the same end works for removing or moving items in place, with a fast pointer that reads and a slow one that writes

Before you move a pointer, ask yourself what that move rules out. If you can't answer, two pointers probably won't work for the problem.`,
  code: [
    { t: "Close in from both ends", c: String.raw`def pair_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1        # need more
        else:
            right -= 1       # need less
    return []

print(pair_sorted([1, 3, 5, 9, 12], 14))` },
    { t: "Slow and fast in one direction", c: String.raw`def move_zeros(nums):
    slow = 0                          # next spot for a non-zero
    for fast in range(len(nums)):
        if nums[fast] != 0:
            nums[slow], nums[fast] = nums[fast], nums[slow]
            slow += 1
    return nums

print(move_zeros([0, 6, 0, 2, 9]))` },
  ],
  spot: ["The input is sorted, or sorting it wouldn't hurt.", "You compare the start with the end, as in palindromes.", "You must change a list in place."],
  cost: "O(n) time, O(1) extra memory. Add O(n log n) if you sort first.",
  traps: ["Use ~left < right~, not ~<=~, when the pair must be two different items.", "Closing in from both ends for a pair sum needs sorted data."],
  quiz: [
    { q: "Sorted list, the sum is too large. Which pointer moves?", o: ["Left, to the right", "Right, to the left", "Both"], a: 1, w: "Only moving the right pointer left can lower the sum." }],
  ex: { p: "Write ~is_mirror(s)~. It returns True if the text reads the same both ways, *ignoring spaces*. Use two pointers, not reversing.",
    starter: String.raw`def is_mirror(s):
    left, right = 0, len(s) - 1
    while left < right:
        # skip spaces, compare, move inwards
        break
    return None`,
    hint: "If ~s[left]~ is a space, move ~left~ and ~continue~. Do the same on the right. If the letters differ, return False.",
    tests: [["is_mirror('nurses run')", "True"], ["is_mirror('hello')", "False"], ["is_mirror('')", "True"], ["is_mirror('a b')", "False"]],
    sol: String.raw`def is_mirror(s):
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] == " ":
            left += 1
            continue
        if s[right] == " ":
            right -= 1
            continue
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True` },
  lc: [[125, "Skip anything that isn't a letter or digit."], [283, "The second example above."], [26, "Slow writes, fast reads."], [167, "The first example, with 1-based indexes."], [11, "Move the shorter wall. Why?"], [15, "Sort, fix one number, then use two pointers."], [42, "Track the tallest wall on each side."]] });

lesson({ id: "sliding-window", stage: 2, title: "Sliding window",
  about: "Finding the longest or shortest part of a list or string that follows a rule.", mins: 35, viz: "window",
  body: `You want the longest part of a string that has no repeated letters. You could check every possible part, but that's slow, and parts next to each other share almost all of their letters anyway.

So you keep one *window*, from ~left~ to ~right~. Move ~right~ forward one step to let in a new letter. If that breaks the rule, move ~left~ forward until the window is fine again, and keep track of the longest one you've had.

It looks like O(n²) because there's a loop inside a loop, but each letter comes in once and goes out at most once. That's 2n moves at the very most, so it's O(n).

Windows come in two kinds:
- With a fixed size k, you add the new item and remove the one that fell off the other end
- With a changing size, you let it grow and then shrink it. For the longest one, shrink while the rule is broken. For the shortest one, shrink while the rule still holds`,
  code: [
    { t: "Longest stretch with no repeats", c: String.raw`def longest_no_repeat(s):
    inside = set()
    left = 0
    best = 0
    for right, ch in enumerate(s):
        while ch in inside:          # would break the rule: shrink
            inside.remove(s[left])
            left += 1
        inside.add(ch)               # now ch can come in
        best = max(best, right - left + 1)
    return best

print(longest_no_repeat("abcacdb"))` },
    { t: "Fixed size window", c: String.raw`def max_sum(nums, k):
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]   # one in, one out
        best = max(best, window)
    return best

print(max_sum([2, 1, 5, 1, 3, 2], 3))` },
  ],
  spot: ["The words longest, shortest or contiguous with substring or subarray.", "Adding an item can only push the rule one way, so shrinking always repairs it."],
  cost: "O(n) time. Memory is whatever the window tracks.",
  traps: ["Window length is ~right - left + 1~.", "For sums with negative numbers the window idea breaks. Use prefix sums and a hash map."],
  quiz: [
    { q: "Why is the nested while loop still O(n)?", o: ["It runs only once", "~left~ only moves forward, at most n steps in total", "Sets are fast"], a: 1, w: "Over the whole run ~left~ can take at most n steps." }],
  ex: { p: "Write ~shortest_at_least(nums, target)~. All numbers are positive. Return the length of the shortest stretch whose sum is at least ~target~, or 0 if there isn't one.",
    starter: String.raw`def shortest_at_least(nums, target):
    left = 0
    total = 0
    best = len(nums) + 1
    for right in range(len(nums)):
        total += nums[right]
        # while the window is big enough: record it, then shrink
    return 0 if best > len(nums) else best`,
    hint: "~while total >= target~: update ~best~, subtract ~nums[left]~, and move ~left~.",
    tests: [["shortest_at_least([2, 3, 1, 2, 4, 3], 7)", "2"], ["shortest_at_least([1, 1], 5)", "0"], ["shortest_at_least([9], 4)", "1"]],
    sol: String.raw`def shortest_at_least(nums, target):
    left = 0
    total = 0
    best = len(nums) + 1
    for right in range(len(nums)):
        total += nums[right]
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best > len(nums) else best` },
  lc: [[643, "Fixed size window."], [3, "The first example above."], [209, "The exercise you just did."], [1004, "Allow at most k zeros inside."], [567, "A fixed window with letter counts."], [424, "Window size minus the most common letter."], [76, "Shrink while it's still valid."]] });

lesson({ id: "binary-search", stage: 2, title: "Binary search",
  about: "Finding a value in a sorted list by halving the search range.", mins: 30, viz: "bsearch",
  body: `If a list is sorted, looking at the middle item tells you which half can't have what you're looking for. You drop that half and do the same with the rest. A million items take about 20 looks.

Keep two borders, ~lo~ and ~hi~, and make sure that if the target is in the list, it's always somewhere between them. After you've checked ~mid~, move past it with ~mid + 1~ or ~mid - 1~. If you leave ~mid~ inside the range, the loop might never end.

The second example finds the first position where something becomes true, like the first number that's at least 7. You'll use this version more often than the first one. Python has it built in as ~bisect_left~.`,
  code: [
    { t: "Find a value", c: String.raw`def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1       # target is to the right
        else:
            hi = mid - 1       # target is to the left
    return -1

print(search([2, 5, 8, 12, 16, 23, 38], 16))` },
    { t: "First position where x >= target", c: String.raw`from bisect import bisect_left

def first_at_least(nums, target):
    lo, hi = 0, len(nums)      # hi can be the answer
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= target:
            hi = mid           # mid might be the answer: keep it
        else:
            lo = mid + 1
    return lo

nums = [1, 3, 3, 7, 9]
print(first_at_least(nums, 3), bisect_left(nums, 3))
print(first_at_least(nums, 10))    # past the end` },
  ],
  spot: ["Sorted input and a search.", "The problem demands O(log n).", "A yes/no question that goes no, no, no, yes, yes, yes."],
  cost: "O(log n) time, O(1) memory.",
  traps: ["Don't mix the two forms. ~while lo <= hi~ goes with ~hi = mid - 1~. ~while lo < hi~ goes with ~hi = mid~.", "Test with one item and with two items. That's where most bugs show up."],
  quiz: [
    { q: "About how many looks for 1,000 sorted items?", o: ["10", "100", "500"], a: 0, w: "2 to the power 10 is 1,024, so ten halvings are enough." },
    { q: "~nums[mid] < target~. What next?", o: ["~hi = mid - 1~", "~lo = mid + 1~", "~lo = mid~"], a: 1, w: "~mid~ and everything left of it is too small." }],
  ex: { p: "Write ~count_target(nums, target)~ for a sorted list of whole numbers. It returns how many times the target appears, in O(log n). You can use the ~first_at_least~ idea twice.",
    starter: String.raw`def first_at_least(nums, target):
    lo, hi = 0, len(nums)
    # your binary search here
    return lo

def count_target(nums, target):
    # where does target start, and where does target + 1 start?
    return -1`,
    hint: "The copies of 7 start at ~first_at_least(nums, 7)~ and end just before ~first_at_least(nums, 8)~.",
    tests: [["count_target([1, 3, 3, 3, 7], 3)", "3"], ["count_target([1, 2], 5)", "0"], ["count_target([4, 4], 4)", "2"], ["count_target([], 1)", "0"]],
    sol: String.raw`def first_at_least(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo

def count_target(nums, target):
    return first_at_least(nums, target + 1) - first_at_least(nums, target)` },
  lc: [[704, "The first form exactly."], [35, "The second form exactly."], [278, "First position where something is true."], [74, "Treat the grid as one long list."], [34, "Two searches, like the exercise."], [153, "Compare mid with the right end."], [33, "One half is always sorted. Find which."]] });

lesson({ id: "search-answer", stage: 2, title: "Search on the answer",
  about: "Using binary search to find the smallest or largest value that works.", mins: 30, viz: "koko",
  body: `Sometimes the input isn't sorted, but the possible answers are.

Suppose a printer has jobs of 3, 6, 7 and 11 pages and has to finish them in 8 hours. It only works on one job per hour, so if a job finishes early, the rest of that hour is wasted. You want the slowest speed, in pages per hour, that still gets everything done.

A speed of 1 is too slow, and 11 is definitely fast enough. If some speed works, then every faster speed works too. So if you wrote the answer next to each speed you'd get no, no, no, yes, yes, yes, and binary search can find the first yes.

To solve a problem like this:
- Work out the smallest and the largest possible answer
- Write ~works(guess)~, which is usually a simple loop
- Binary search for the first guess that works`,
  code: [
    { t: "Slowest printer speed that finishes in time", c: String.raw`def slowest_speed(jobs, hours):
    def works(speed):
        needed = 0
        for pages in jobs:
            needed += (pages + speed - 1) // speed   # round up
        return needed <= hours

    lo, hi = 1, max(jobs)
    while lo < hi:
        mid = (lo + hi) // 2
        if works(mid):
            hi = mid          # works: try slower
        else:
            lo = mid + 1      # too slow
    return lo

print(slowest_speed([3, 6, 7, 11], 8))` },
  ],
  spot: ["Minimise the maximum, maximise the minimum, or smallest value such that.", "Checking one answer is easy. Finding it directly is hard."],
  cost: "O(n × log(range of answers)).",
  traps: ["Make sure ~hi~ really works, or the loop may return a wrong answer.", "Round up without decimals: ~(a + b - 1) // b~."],
  quiz: [
    { q: "What must be true to use this pattern?", o: ["The input is sorted", "Once a guess works, all larger (or all smaller) ones work", "The answer is small"], a: 1, w: "There must be a single switch from no to yes." }],
  ex: { p: "Write ~whole_root(n)~. It returns the largest whole number whose square is at most ~n~. Don't use ~** 0.5~ or ~math~.",
    starter: String.raw`def whole_root(n):
    lo, hi = 0, n
    # find the LAST value where mid * mid <= n
    return -1`,
    hint: "To find the last yes, take the upper middle: ~mid = (lo + hi + 1) // 2~. If it works set ~lo = mid~, otherwise ~hi = mid - 1~. Return ~lo~.",
    tests: [["whole_root(16)", "4"], ["whole_root(27)", "5"], ["whole_root(0)", "0"], ["whole_root(1)", "1"], ["whole_root(10**12)", "10**6"]],
    sol: String.raw`def whole_root(n):
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid * mid <= n:
            lo = mid
        else:
            hi = mid - 1
    return lo` },
  lc: [[69, "The exercise you just did."], [875, "The printer example, with bananas."], [1283, "Same shape, different check."], [1011, "The low end is the heaviest package."], [410, "Minimise the maximum. Same recipe."]] });
