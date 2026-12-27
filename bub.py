def bubble(arr):

    comparisons = 0

    n = len(arr)

    for i in range(n):

        for j in range(n-i-1):

            comparisons += 1

            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]

    print("Sorted Array =", arr)
    print("Comparisons =", comparisons)
    print("Best/Average/Worst = O(n²)")


arr = list(map(int, input("Enter elements: ").split()))

bubble(arr)