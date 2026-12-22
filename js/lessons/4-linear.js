lesson({ id: "stack", stage: 3, title: "Stacks",
  about: "Last in, first out: matching brackets, undo, and nested structures.", mins: 25, viz: "brackets",
  body: `Think of a pile of plates. You put new plates on top and you take plates from the top, so the last one you put down is the first one you pick up. Undo in a text editor works the same way.

You can use a normal Python list as a *stack*. ~append~ puts something on top, ~pop~ takes the top item off, and ~stack[-1]~ looks at it without removing it. All three are O(1).

A stack is what you want when the thing you started last has to be finished first. Brackets are like that. In ~{[()]}~, every closing bracket has to match the last one that's still open. Try your own brackets in the visualizer, and break them on purpose to see what happens.`,
  code: [
    { t: "Do the brackets match?", c: String.raw`def balanced(text):
    partner = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in partner:
            if not stack or stack.pop() != partner[ch]:
                return False
    return not stack          # nothing may be left open

print(balanced("{[()]}"))
print(balanced("(]"))
print(balanced("(("))` },
  ],
  spot: ["Matching pairs or nesting.", "Undo, go back, or cancel the previous item.", "Evaluating an expression."],
  cost: "Push, pop and peek O(1). Memory O(n).",
  traps: ["~pop()~ on an empty list crashes. Check ~if stack~ first.", "Check that the stack is empty at the end, or ~((~ would pass."],
  quiz: [
    { q: "Push 1, push 2, push 3, pop, pop. What's on top?", o: ["1", "2", "3"], a: 0, w: "3 and 2 are removed, which leaves 1." }],
  ex: { p: "Write ~type_out(keys)~. Each letter is typed, and ~#~ means backspace. Return the final text. A backspace on empty text does nothing.",
    starter: String.raw`def type_out(keys):
    stack = []
    for k in keys:
        pass   # letter or backspace?
    return "".join(stack)`,
    hint: "If ~k~ is ~'#'~, pop only when the stack has something. Otherwise append.",
    tests: [["type_out('ab#c')", "'ac'"], ["type_out('##a')", "'a'"], ["type_out('xy##')", "''"]],
    sol: String.raw`def type_out(keys):
    stack = []
    for k in keys:
        if k == "#":
            if stack:
                stack.pop()
        else:
            stack.append(k)
    return "".join(stack)` },
  lc: [[20, "The example above."], [682, "Do exactly what each operation says."], [1047, "Compare with the top of the stack."], [155, "Store the minimum beside each value."], [150, "Pop two, compute, push back."], [394, "Push the unfinished text when a bracket opens."]] });

lesson({ id: "monotonic-stack", stage: 3, title: "Monotonic stack",
  about: "Finding the next greater or smaller element for every position.", mins: 30, viz: "temps",
  body: `You have a list of temperatures, and for each day you want to know how many days it is until a warmer one. If you search forward from every day, that's O(n²).

Instead, let the days wait on a stack until a warmer day turns up. When one does, it's the answer for every colder day at the top of the stack. Those days come off, and the new day goes on and starts waiting.

If you look at the stack from bottom to top, the temperatures never go up. A stack that stays in order like this is called *monotonic*. Every day goes on once and comes off at most once, so the whole thing is O(n).

Store the indexes on the stack and not the temperatures. You can always look up a temperature from its index, and you need the indexes to count the days between them.`,
  code: [
    { t: "Days until a warmer day", c: String.raw`def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []                      # indexes with no answer yet
    for today, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            day = waiting.pop()
            answer[day] = today - day
        waiting.append(today)
    return answer

print(days_until_warmer([30, 28, 27, 29, 33, 31]))` },
  ],
  spot: ["Next greater, next smaller, previous greater.", "How far can this bar stretch before something blocks it?"],
  cost: "O(n) time and O(n) memory.",
  traps: ["Decide what happens with equal values. ~<~ keeps them waiting, ~<=~ pops them.", "Items still on the stack at the end have no answer. Set the default first."],
  quiz: [
    { q: "A new day of 29° arrives and the stack holds 30°, 28°, 27°. Which leave?", o: ["All", "28 and 27", "Only 30"], a: 1, w: "27 and 28 are colder than 29, so they have their answer. 30 keeps waiting." }],
  ex: { p: "Write ~next_smaller(nums)~. For each number return the first smaller number to its right, or -1.",
    starter: String.raw`def next_smaller(nums):
    answer = [-1] * len(nums)
    waiting = []
    # same shape as the example, with the comparison flipped
    return answer`,
    hint: "Pop while ~nums[waiting[-1]] > x~, and store ~x~ as the answer for the popped index.",
    tests: [["next_smaller([4, 8, 5, 2, 7])", "[2, 5, 2, -1, -1]"], ["next_smaller([1, 2, 3])", "[-1, -1, -1]"], ["next_smaller([])", "[]"]],
    sol: String.raw`def next_smaller(nums):
    answer = [-1] * len(nums)
    waiting = []
    for i, x in enumerate(nums):
        while waiting and nums[waiting[-1]] > x:
            answer[waiting.pop()] = x
        waiting.append(i)
    return answer` },
  lc: [[496, "Solve for the big list, store in a dictionary."], [739, "The example above."], [503, "Walk the list twice for the circle."], [901, "Store the span next to the price."], [84, "Find the previous and next smaller bar."]] });

lesson({ id: "queue", stage: 3, title: "Queues and deques",
  about: "First in, first out, and Python's deque.", mins: 20, viz: "queue",
  body: `A *queue* works like the line at a ticket counter, where you join at the back and get served from the front.

You could use ~list.pop(0)~ for this, but it has to move every other item along by one, so it's O(n). Use ~deque~ from ~collections~ instead (it's pronounced "deck"). It can add and remove at both ends with ~append~, ~appendleft~, ~pop~ and ~popleft~, and all of them are O(1).

You'll need queues for breadth-first search, which comes up with trees, graphs and shortest paths. For now, just get used to the four operations.

A deque is also handy for a sliding window. New items go in at the back, and the ones that are too old come out at the front.`,
  code: [
    { t: "The four operations", c: String.raw`from collections import deque

line = deque(["Asha", "Ben"])
line.append("Chen")        # join at the back
first = line.popleft()     # leave from the front
print(first, list(line))

line.appendleft("VIP")     # jump to the front
last = line.pop()          # leave from the back
print(last, list(line))` },
    { t: "Keep only recent events", c: String.raw`from collections import deque

recent = deque()

def visit(second):
    """How many visits in the last 10 seconds?"""
    recent.append(second)
    while recent[0] < second - 10:
        recent.popleft()
    return len(recent)

print([visit(t) for t in (1, 5, 11, 14, 30)])` },
  ],
  spot: ["Process things in arrival order.", "Explore level by level.", "Only the last k items or seconds matter."],
  cost: "All four end operations O(1). Reaching into the middle O(n).",
  traps: ["~popleft()~ on an empty deque crashes. Check ~if line~.", "~deque~ must be imported on your computer. LeetCode imports it for you."],
  quiz: [
    { q: "Why not use ~list.pop(0)~ as a queue?", o: ["It returns the wrong item", "It's O(n) each time", "Lists can't remove items"], a: 1, w: "It works, but every remaining item shifts by one." }],
  ex: { p: "Write ~last_standing(n, k)~. People 1 to n stand in a circle. Count k people starting from the front, and the k-th leaves. Continue from the next person. Return the last one left.",
    starter: String.raw`from collections import deque

def last_standing(n, k):
    circle = deque(range(1, n + 1))
    while len(circle) > 1:
        # move k - 1 people from front to back, then remove one
        break
    return circle[0]`,
    hint: "~circle.append(circle.popleft())~ moves one person from the front to the back.",
    tests: [["last_standing(5, 2)", "3"], ["last_standing(1, 7)", "1"], ["last_standing(6, 3)", "1"]],
    sol: String.raw`from collections import deque

def last_standing(n, k):
    circle = deque(range(1, n + 1))
    while len(circle) > 1:
        for _ in range(k - 1):
            circle.append(circle.popleft())
        circle.popleft()
    return circle[0]` },
  lc: [[933, "The second example above."], [1700, "Simulate it, and notice when you're stuck."], [232, "Two stacks make a queue."], [225, "Rotate after each push."], [622, "Fixed array with a moving start."], [239, "A deque that stays in decreasing order."]] });

lesson({ id: "linked-list", stage: 3, title: "Linked lists",
  about: "Nodes that point to the next node, and how to reverse or edit the chain.", mins: 35, viz: "reverse",
  body: `The items in a linked list can be anywhere in memory. Each *node* holds a value and a reference to the next node, and all you keep is the first one, called the *head*.

You can't jump straight to the fifth item. You have to follow the links one at a time, so getting to an item is O(n). On the other hand, if you already have a node, adding or removing the one after it is O(1), because you only change a link or two and nothing has to move.

Most linked list problems use some mix of these:
- Walking along the list with ~node = node.next~ until you get to ~None~
- Changing a link, after you've saved the next node so you don't lose it
- Putting a fake *dummy node* before the head, so that removing the first item works like removing any other

Draw the boxes and arrows on paper while you do these. It really helps.`,
  code: [
    { t: "Reverse a list", pre: "list", c: String.raw`def reverse(head):
    prev = None
    node = head
    while node:
        after = node.next     # 1. save the rest
        node.next = prev      # 2. turn the arrow around
        prev = node           # 3. step forward
        node = after
    return prev               # prev is the new head

print(to_list(reverse(build([1, 2, 3, 4]))))` },
    { t: "Remove nodes with a dummy", pre: "list", c: String.raw`def remove_value(head, target):
    dummy = ListNode(0, head)
    node = dummy
    while node.next:
        if node.next.val == target:
            node.next = node.next.next   # skip over it
        else:
            node = node.next
    return dummy.next

print(to_list(remove_value(build([7, 1, 7, 2]), 7)))` },
  ],
  spot: ["The input is ~head: Optional[ListNode]~.", "You need fast insert and delete, as in an LRU cache."],
  cost: "Walk or search O(n). Insert or delete after a known node O(1).",
  traps: ["Overwriting ~node.next~ before saving it loses the rest of the list.", "Before ~node.next.next~, make sure ~node.next~ isn't ~None~.", "Return ~dummy.next~, not ~head~. The head may be gone."],
  quiz: [
    { q: "What must you do before ~node.next = prev~?", o: ["Save ~node.next~", "Set ~node~ to None", "Move ~prev~"], a: 0, w: "That link is your only way to the rest of the list." }],
  ex: { p: "Write ~insert_sorted(head, value)~. The list is sorted. Insert a new node so it stays sorted, and return the head.", pre: "list",
    starter: String.raw`def insert_sorted(head, value):
    dummy = ListNode(0, head)
    node = dummy
    # walk while the next value is smaller, then link the new node in
    return dummy.next`,
    hint: "Loop ~while node.next and node.next.val < value~. Then ~node.next = ListNode(value, node.next)~.",
    tests: [["to_list(insert_sorted(build([1, 3, 5]), 4))", "[1, 3, 4, 5]"], ["to_list(insert_sorted(build([2]), 1))", "[1, 2]"], ["to_list(insert_sorted(None, 9))", "[9]"]],
    sol: String.raw`def insert_sorted(head, value):
    dummy = ListNode(0, head)
    node = dummy
    while node.next and node.next.val < value:
        node = node.next
    node.next = ListNode(value, node.next)
    return dummy.next` },
  lc: [[206, "The first example above."], [83, "Skip a node when it equals the next one."], [203, "The dummy example above."], [21, "Merge from the sorting lesson, with nodes."], [19, "Two pointers with a gap of n."], [2, "Add digit by digit with a carry."], [146, "Dictionary plus a doubly linked list."]] });

lesson({ id: "fast-slow", stage: 3, title: "Fast and slow pointers",
  about: "Finding the middle of a linked list, or a cycle, with two speeds.", mins: 25, viz: "cycle",
  body: `How can you tell if a linked list ends, or if it loops back on itself? You could put every node you visit in a set, but there's a way that needs no extra memory.

Use two pointers, where ~slow~ moves one step at a time and ~fast~ moves two. If the list ends, ~fast~ gets to the end. If there's a loop, both of them end up going around in it, and ~fast~ catches up by one step every round until they meet.

You can find the middle the same way. When ~fast~ gets to the end, ~slow~ has gone half as far, so it's on the middle node.

Some problems need both this and reversing. To check whether a list is a palindrome, for example, you find the middle, reverse the second half and compare the two halves.`,
  code: [
    { t: "Find the middle", pre: "list", c: String.raw`def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

print(middle(build([1, 2, 3, 4, 5])).val)
print(middle(build([1, 2, 3, 4])).val)     # second of the two middles` },
    { t: "Detect a loop", pre: "list", c: String.raw`def has_loop(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:          # same object, not just same value
            return True
    return False

a = build([1, 2, 3, 4])
print(has_loop(a))
a.next.next.next.next = a.next    # 4 now points back to 2
print(has_loop(a))` },
  ],
  spot: ["A loop or cycle in a chain of steps.", "The middle of a linked list in one pass.", "O(1) memory is required."],
  cost: "O(n) time, O(1) memory.",
  traps: ["Check ~fast and fast.next~, in that order.", "Compare nodes with ~is~. Two different nodes can hold the same value."],
  quiz: [
    { q: "The list has 7 nodes. When fast reaches the last node, slow is on node:", o: ["3", "4", "7"], a: 1, w: "Fast went from node 1 to 7 in three double steps, so slow took three steps from 1 to 4." }],
  ex: { p: "Write ~from_end(head, k)~. It returns the *value* of the k-th node from the end (k = 1 is the last), in one pass. Assume k is valid.", pre: "list",
    starter: String.raw`def from_end(head, k):
    lead = head
    trail = head
    # give lead a head start of k steps, then move both
    return trail.val`,
    hint: "After the head start, walk both until ~lead~ is ~None~. The gap stays k.",
    tests: [["from_end(build([10, 20, 30, 40]), 1)", "40"], ["from_end(build([10, 20, 30, 40]), 4)", "10"], ["from_end(build([5, 6, 7]), 2)", "6"]],
    sol: String.raw`def from_end(head, k):
    lead = head
    trail = head
    for _ in range(k):
        lead = lead.next
    while lead:
        lead = lead.next
        trail = trail.next
    return trail.val` },
  lc: [[876, "The first example above."], [141, "The second example above."], [202, "A number chain can loop too."], [234, "Middle, reverse, compare."], [142, "After they meet, restart one from the head."], [143, "Middle, reverse, weave together."], [287, "Treat values as links."]] });
