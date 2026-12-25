import type { Language } from '../types/visualizer';

export type Sem1to4Id =
  | 'bubble-sort'
  | 'linear-search'
  | 'binary-search'
  | 'two-pointers'
  | 'stack-ops'
  | 'linked-list-reverse'
  | 'bst-search'
  | 'recursive-fibonacci'
  | 'merge-sort';

export const TEMPLATES_SEM_1_TO_4: Record<Language, Record<Sem1to4Id, string>> = {
  python: {
    'bubble-sort': `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr

nums = [19, 7, 25, 11, 4]
result = bubble_sort(nums)
print("Sorted:", result)`,

    'linear-search': `def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1

nums = [14, 33, 9, 27, 41, 18]
pos = linear_search(nums, 27)
print("Found at index:", pos)`,

    'binary-search': `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

nums = [3, 8, 12, 17, 23, 31, 42]
idx = binary_search(nums, 23)
print("Found at index:", idx)`,

    'two-pointers': `def two_sum_sorted(arr, target):
    left = 0
    right = len(arr) - 1
    while left < right:
        current_sum = arr[left] + arr[right]
        if current_sum == target:
            return [left, right]
        elif current_sum < target:
            left += 1
        else:
            right -= 1
    return []

nums = [2, 5, 8, 11, 15, 21]
pair = two_sum_sorted(nums, 19)
print("Pair indices:", pair)`,

    'stack-ops': `def is_balanced(expr):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in expr:
        if ch in '([{':
            stack.append(ch)
        elif ch in ')]}':
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0

result = is_balanced("{[()]}")
print("Balanced:", result)`,

    'linked-list-reverse': `class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def reverse_list(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

head = Node(10, Node(20, Node(30, Node(40))))
rev = reverse_list(head)
print("New head:", rev.val)`,

    'bst-search': `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def bst_search(root, target):
    curr = root
    while curr:
        if target == curr.val:
            return True
        elif target < curr.val:
            curr = curr.left
        else:
            curr = curr.right
    return False

root = TreeNode(20, TreeNode(10, TreeNode(5), TreeNode(15)), TreeNode(30))
print("Found 15:", bst_search(root, 15))`,

    'recursive-fibonacci': `def fib(n):
    if n <= 1:
        return n
    left = fib(n - 1)
    right = fib(n - 2)
    return left + right

result = fib(4)
print("fib(4) =", result)`,

    'merge-sort': `def merge_sort(arr, left, right):
    if left >= right:
        return
    mid = (left + right) // 2
    merge_sort(arr, left, mid)
    merge_sort(arr, mid + 1, right)
    merge(arr, left, mid, right)

def merge(arr, left, mid, right):
    temp = []
    i, j = left, mid + 1
    while i <= mid and j <= right:
        if arr[i] <= arr[j]:
            temp.append(arr[i])
            i += 1
        else:
            temp.append(arr[j])
            j += 1
    temp.extend(arr[i:mid + 1])
    temp.extend(arr[j:right + 1])
    arr[left:right + 1] = temp

nums = [38, 27, 43, 3, 9, 82, 10]
merge_sort(nums, 0, len(nums) - 1)
print("Sorted:", nums)`,
  },

  c: {
    'bubble-sort': `#include <stdio.h>

void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int tmp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = tmp;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}

int main() {
    int nums[] = {19, 7, 25, 11, 4};
    bubbleSort(nums, 5);
    printf("Sorted: %d %d %d\\n", nums[0], nums[1], nums[4]);
    return 0;
}`,

    'linear-search': `#include <stdio.h>

int linearSearch(int arr[], int n, int target) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}

int main() {
    int nums[] = {14, 33, 9, 27, 41, 18};
    int pos = linearSearch(nums, 6, 27);
    printf("Found at index: %d\\n", pos);
    return 0;
}`,

    'binary-search': `#include <stdio.h>

int binarySearch(int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main() {
    int nums[] = {3, 8, 12, 17, 23, 31, 42};
    int idx = binarySearch(nums, 7, 23);
    printf("Found at index: %d\\n", idx);
    return 0;
}`,

    'two-pointers': `#include <stdio.h>

void twoSumSorted(int arr[], int n, int target) {
    int left = 0, right = n - 1;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target) {
            printf("Pair indices: %d, %d\\n", left, right);
            return;
        } else if (sum < target) left++;
        else right--;
    }
}

int main() {
    int nums[] = {2, 5, 8, 11, 15, 21};
    twoSumSorted(nums, 6, 19);
    return 0;
}`,

    'stack-ops': `#include <stdio.h>

int isBalanced(const char* expr) {
    char stack[32];
    int top = -1;
    for (int i = 0; expr[i] != '\\0'; i++) {
        char ch = expr[i];
        if (ch == '(' || ch == '[' || ch == '{') {
            stack[++top] = ch;
        } else {
            if (top < 0) return 0;
            char open = stack[top--];
            if ((ch == ')' && open != '(') || (ch == ']' && open != '[') || (ch == '}' && open != '{'))
                return 0;
        }
    }
    return top == -1;
}

int main() {
    printf("Balanced: %d\\n", isBalanced("{[()]}"));
    return 0;
}`,

    'linked-list-reverse': `#include <stdio.h>

struct Node { int val; struct Node* next; };

struct Node* reverseList(struct Node* head) {
    struct Node *prev = NULL, *curr = head, *nxt = NULL;
    while (curr != NULL) {
        nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}

int main() {
    struct Node n4 = {40, NULL}, n3 = {30, &n4}, n2 = {20, &n3}, n1 = {10, &n2};
    struct Node* rev = reverseList(&n1);
    printf("New head: %d\\n", rev->val);
    return 0;
}`,

    'bst-search': `#include <stdio.h>

struct Node { int val; struct Node *left, *right; };

int bstSearch(struct Node* root, int target) {
    struct Node* curr = root;
    while (curr != NULL) {
        if (target == curr->val) return 1;
        else if (target < curr->val) curr = curr->left;
        else curr = curr->right;
    }
    return 0;
}

int main() {
    struct Node n5 = {5, NULL, NULL}, n15 = {15, NULL, NULL};
    struct Node n10 = {10, &n5, &n15}, n30 = {30, NULL, NULL};
    struct Node root = {20, &n10, &n30};
    printf("Found 15: %d\\n", bstSearch(&root, 15));
    return 0;
}`,

    'recursive-fibonacci': `#include <stdio.h>

int fib(int n) {
    if (n <= 1) return n;
    int left = fib(n - 1);
    int right = fib(n - 2);
    return left + right;
}

int main() {
    int result = fib(4);
    printf("fib(4) = %d\\n", result);
    return 0;
}`,

    'merge-sort': `#include <stdio.h>

void merge(int arr[], int l, int m, int r) {
    int temp[16], i = l, j = m + 1, k = 0;
    while (i <= m && j <= r)
        temp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];
    while (i <= m) temp[k++] = arr[i++];
    while (j <= r) temp[k++] = arr[j++];
    for (int p = 0; p < k; p++) arr[l + p] = temp[p];
}

void mergeSort(int arr[], int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    merge(arr, l, m, r);
}

int main() {
    int nums[] = {38, 27, 43, 3, 9, 82, 10};
    mergeSort(nums, 0, 6);
    printf("Sorted: %d ... %d\\n", nums[0], nums[6]);
    return 0;
}`,
  },

  cpp: {
    'bubble-sort': `#include <iostream>
#include <vector>
using namespace std;

void bubbleSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}

int main() {
    vector<int> nums = {19, 7, 25, 11, 4};
    bubbleSort(nums);
    cout << "Sorted array ready" << endl;
    return 0;
}`,

    'linear-search': `#include <iostream>
#include <vector>
using namespace std;

int linearSearch(const vector<int>& arr, int target) {
    for (int i = 0; i < (int)arr.size(); i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}

int main() {
    vector<int> nums = {14, 33, 9, 27, 41, 18};
    cout << "Found at index: " << linearSearch(nums, 27) << endl;
    return 0;
}`,

    'binary-search': `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& arr, int target) {
    int low = 0, high = arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target)
            return mid;
        else if (arr[mid] < target)
            low = mid + 1;
        else
            high = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> nums = {3, 8, 12, 17, 23, 31, 42};
    int idx = binarySearch(nums, 23);
    cout << "Found at index: " << idx << endl;
    return 0;
}`,

    'two-pointers': `#include <iostream>
#include <vector>
using namespace std;

vector<int> twoSumSorted(const vector<int>& arr, int target) {
    int left = 0, right = arr.size() - 1;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target)
            return {left, right};
        else if (sum < target)
            left++;
        else
            right--;
    }
    return {};
}

int main() {
    vector<int> nums = {2, 5, 8, 11, 15, 21};
    auto pair = twoSumSorted(nums, 19);
    cout << "Pair: " << pair[0] << ", " << pair[1] << endl;
    return 0;
}`,

    'stack-ops': `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isBalanced(const string& expr) {
    stack<char> st;
    for (char ch : expr) {
        if (ch == '(' || ch == '[' || ch == '{') st.push(ch);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((ch == ')' && top != '(') || (ch == ']' && top != '[') || (ch == '}' && top != '{'))
                return false;
        }
    }
    return st.empty();
}

int main() {
    cout << "Balanced: " << isBalanced("{[()]}") << endl;
    return 0;
}`,

    'linked-list-reverse': `#include <iostream>
using namespace std;

struct Node { int val; Node* next; };

Node* reverseList(Node* head) {
    Node *prev = nullptr, *curr = head;
    while (curr) {
        Node* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}

int main() {
    Node n4{40, nullptr}, n3{30, &n4}, n2{20, &n3}, n1{10, &n2};
    Node* rev = reverseList(&n1);
    cout << "New head: " << rev->val << endl;
    return 0;
}`,

    'bst-search': `#include <iostream>
using namespace std;

struct Node { int val; Node *left, *right; };

bool bstSearch(Node* root, int target) {
    Node* curr = root;
    while (curr) {
        if (target == curr->val) return true;
        curr = (target < curr->val) ? curr->left : curr->right;
    }
    return false;
}

int main() {
    Node n5{5, nullptr, nullptr}, n15{15, nullptr, nullptr};
    Node n10{10, &n5, &n15}, n30{30, nullptr, nullptr}, root{20, &n10, &n30};
    cout << "Found 15: " << bstSearch(&root, 15) << endl;
    return 0;
}`,

    'recursive-fibonacci': `#include <iostream>
using namespace std;

int fib(int n) {
    if (n <= 1) {
        return n;
    }
    int left = fib(n - 1);
    int right = fib(n - 2);
    return left + right;
}

int main() {
    int result = fib(4);
    cout << "fib(4) = " << result << endl;
    return 0;
}`,

    'merge-sort': `#include <iostream>
#include <vector>
using namespace std;

void merge(vector<int>& arr, int left, int mid, int right) {
    vector<int> temp;
    int i = left, j = mid + 1;
    while (i <= mid && j <= right) {
        if (arr[i] <= arr[j]) temp.push_back(arr[i++]);
        else temp.push_back(arr[j++]);
    }
    while (i <= mid) temp.push_back(arr[i++]);
    while (j <= right) temp.push_back(arr[j++]);
    for (int k = 0; k < temp.size(); k++)
        arr[left + k] = temp[k];
}

void mergeSort(vector<int>& arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}

int main() {
    vector<int> nums = {38, 27, 43, 3, 9, 82, 10};
    mergeSort(nums, 0, nums.size() - 1);
    cout << "Sorted" << endl;
    return 0;
}`,
  },

  java: {
    'bubble-sort': `import java.util.Arrays;

public class Main {
    static void bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            if (!swapped) break;
        }
    }

    public static void main(String[] args) {
        int[] nums = {19, 7, 25, 11, 4};
        bubbleSort(nums);
        System.out.println(Arrays.toString(nums));
    }
}`,

    'linear-search': `public class Main {
    static int linearSearch(int[] arr, int target) {
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == target) return i;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] nums = {14, 33, 9, 27, 41, 18};
        System.out.println("Found at index: " + linearSearch(nums, 27));
    }
}`,

    'binary-search': `public class Main {
    static int binarySearch(int[] arr, int target) {
        int low = 0;
        int high = arr.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) {
                return mid;
            } else if (arr[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] nums = {3, 8, 12, 17, 23, 31, 42};
        int idx = binarySearch(nums, 23);
        System.out.println("Found at index: " + idx);
    }
}`,

    'two-pointers': `import java.util.Arrays;

public class Main {
    static int[] twoSumSorted(int[] arr, int target) {
        int left = 0;
        int right = arr.length - 1;
        while (left < right) {
            int sum = arr[left] + arr[right];
            if (sum == target) {
                return new int[]{left, right};
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        int[] nums = {2, 5, 8, 11, 15, 21};
        int[] pair = twoSumSorted(nums, 19);
        System.out.println(Arrays.toString(pair));
    }
}`,

    'stack-ops': `import java.util.ArrayDeque;

public class Main {
    static boolean isBalanced(String expr) {
        ArrayDeque<Character> stack = new ArrayDeque<>();
        for (char ch : expr.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') stack.push(ch);
            else {
                if (stack.isEmpty()) return false;
                char top = stack.pop();
                if ((ch == ')' && top != '(') || (ch == ']' && top != '[') || (ch == '}' && top != '{'))
                    return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println("Balanced: " + isBalanced("{[()]}"));
    }
}`,

    'linked-list-reverse': `public class Main {
    static class Node {
        int val; Node next;
        Node(int v, Node n) { val = v; next = n; }
    }

    static Node reverseList(Node head) {
        Node prev = null, curr = head;
        while (curr != null) {
            Node nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }

    public static void main(String[] args) {
        Node head = new Node(10, new Node(20, new Node(30, new Node(40, null))));
        Node rev = reverseList(head);
        System.out.println("New head: " + rev.val);
    }
}`,

    'bst-search': `public class Main {
    static class Node {
        int val; Node left, right;
        Node(int v, Node l, Node r) { val = v; left = l; right = r; }
    }

    static boolean bstSearch(Node root, int target) {
        Node curr = root;
        while (curr != null) {
            if (target == curr.val) return true;
            curr = (target < curr.val) ? curr.left : curr.right;
        }
        return false;
    }

    public static void main(String[] args) {
        Node root = new Node(20, new Node(10, new Node(5, null, null), new Node(15, null, null)), new Node(30, null, null));
        System.out.println("Found 15: " + bstSearch(root, 15));
    }
}`,

    'recursive-fibonacci': `public class Main {
    static int fib(int n) {
        if (n <= 1) {
            return n;
        }
        int left = fib(n - 1);
        int right = fib(n - 2);
        return left + right;
    }

    public static void main(String[] args) {
        int result = fib(4);
        System.out.println("fib(4) = " + result);
    }
}`,

    'merge-sort': `import java.util.Arrays;

public class Main {
    static void merge(int[] arr, int left, int mid, int right) {
        int[] temp = new int[right - left + 1];
        int i = left, j = mid + 1, k = 0;
        while (i <= mid && j <= right) {
            temp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];
        }
        while (i <= mid) temp[k++] = arr[i++];
        while (j <= right) temp[k++] = arr[j++];
        System.arraycopy(temp, 0, arr, left, temp.length);
    }

    static void mergeSort(int[] arr, int left, int right) {
        if (left >= right) return;
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }

    public static void main(String[] args) {
        int[] nums = {38, 27, 43, 3, 9, 82, 10};
        mergeSort(nums, 0, nums.length - 1);
        System.out.println(Arrays.toString(nums));
    }
}`,
  },

  javascript: {
    'bubble-sort': `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}

const nums = [19, 7, 25, 11, 4];
const result = bubbleSort(nums);
console.log("Sorted:", result);`,

    'linear-search': `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}

const nums = [14, 33, 9, 27, 41, 18];
console.log("Found at index:", linearSearch(nums, 27));`,

    'binary-search': `function binarySearch(arr, target) {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) {
      return mid;
    } else if (arr[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -1;
}

const nums = [3, 8, 12, 17, 23, 31, 42];
const idx = binarySearch(nums, 23);
console.log("Found at index:", idx);`,

    'two-pointers': `function twoSumSorted(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  while (left < right) {
    const currentSum = arr[left] + arr[right];
    if (currentSum === target) {
      return [left, right];
    } else if (currentSum < target) {
      left++;
    } else {
      right--;
    }
  }
  return [];
}

const nums = [2, 5, 8, 11, 15, 21];
const pair = twoSumSorted(nums, 19);
console.log("Pair indices:", pair);`,

    'stack-ops': `function isBalanced(expr) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  for (const ch of expr) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (')]}'.includes(ch)) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}

console.log("Balanced:", isBalanced("{[()]}"));`,

    'linked-list-reverse': `function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr) {
    const nxt = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nxt;
  }
  return prev;
}

const head = { val: 10, next: { val: 20, next: { val: 30, next: { val: 40, next: null } } } };
const rev = reverseList(head);
console.log("New head:", rev.val);`,

    'bst-search': `function bstSearch(root, target) {
  let curr = root;
  while (curr) {
    if (target === curr.val) return true;
    curr = target < curr.val ? curr.left : curr.right;
  }
  return false;
}

const root = {
  val: 20,
  left: { val: 10, left: { val: 5, left: null, right: null }, right: { val: 15, left: null, right: null } },
  right: { val: 30, left: null, right: null },
};
console.log("Found 15:", bstSearch(root, 15));`,

    'recursive-fibonacci': `function fib(n) {
  if (n <= 1) {
    return n;
  }
  const left = fib(n - 1);
  const right = fib(n - 2);
  return left + right;
}

const result = fib(4);
console.log("fib(4) =", result);`,

    'merge-sort': `function mergeSort(arr, left = 0, right = arr.length - 1) {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  mergeSort(arr, left, mid);
  mergeSort(arr, mid + 1, right);
  merge(arr, left, mid, right);
}

function merge(arr, left, mid, right) {
  const temp = [];
  let i = left;
  let j = mid + 1;
  while (i <= mid && j <= right) {
    if (arr[i] <= arr[j]) temp.push(arr[i++]);
    else temp.push(arr[j++]);
  }
  while (i <= mid) temp.push(arr[i++]);
  while (j <= right) temp.push(arr[j++]);
  for (let k = 0; k < temp.length; k++) {
    arr[left + k] = temp[k];
  }
}

const nums = [38, 27, 43, 3, 9, 82, 10];
mergeSort(nums);
console.log("Sorted:", nums);`,
  },
};
