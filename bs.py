def bs(arr,key):
    start = 0
    end = len(arr) - 1
    compar = 0
    
    while start <= end:
       compar += 1
       mid = (start + end) // 2

       if arr[mid] == key:
         print("element found")
         print("comparisons = ",compar)
         
         if compar == 1:
            print("best case: o(1)")
         else:
            print("average case: o(log n)")

         return

       elif key > arr[mid]:
          start = mid + 1

       else:
          end = mid - 1

    print("element not found")
    print("comparisons: ",compar)
    print("worst case: o(log n)")

arr = [10,20,30,40,50,60,70]
key = int(input("enter a elment: "))

bs(arr,key)