import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// ==================== Binary Search Tree Node ====================
class TreeNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.x = 0;
    this.y = 0;
  }
}

class BinarySearchTree {
  constructor() {
    this.root = null;
  }

  insert(value) {
    const newNode = new TreeNode(value);
    if (!this.root) {
      this.root = newNode;
      return true;
    }

    let current = this.root;
    while (true) {
      if (value === current.value) return false;
      if (value < current.value) {
        if (!current.left) {
          current.left = newNode;
          return true;
        }
        current = current.left;
      } else {
        if (!current.right) {
          current.right = newNode;
          return true;
        }
        current = current.right;
      }
    }
  }

  search(value) {
    let current = this.root;
    const path = [];
    while (current) {
      path.push(current.value);
      if (value === current.value) return { found: true, path };
      if (value < current.value) current = current.left;
      else current = current.right;
    }
    return { found: false, path };
  }

  inorder(node = this.root, result = []) {
    if (node) {
      this.inorder(node.left, result);
      result.push(node.value);
      this.inorder(node.right, result);
    }
    return result;
  }

  preorder(node = this.root, result = []) {
    if (node) {
      result.push(node.value);
      this.preorder(node.left, result);
      this.preorder(node.right, result);
    }
    return result;
  }

  postorder(node = this.root, result = []) {
    if (node) {
      this.postorder(node.left, result);
      this.postorder(node.right, result);
      result.push(node.value);
    }
    return result;
  }
}

// ==================== Sorting Algorithms ====================
const sortingAlgorithms = {
  bubbleSort: async (arr, setArray, setStats, speed) => {
    const newArr = [...arr];
    let comparisons = 0;
    let swaps = 0;

    for (let i = 0; i < newArr.length - 1; i++) {
      for (let j = 0; j < newArr.length - i - 1; j++) {
        comparisons++;
        if (newArr[j].value > newArr[j + 1].value) {
          swaps++;
          [newArr[j], newArr[j + 1]] = [newArr[j + 1], newArr[j]];
          setArray([...newArr]);
          setStats({ comparisons, swaps, algorithm: 'Bubble Sort' });
          await new Promise(resolve => setTimeout(resolve, speed));
        }
      }
    }
  },

  quickSort: async (arr, setArray, setStats, speed, start = 0, end = arr.length - 1, comparisons = { value: 0 }, swaps = { value: 0 }) => {
    if (start >= end) return;

    const partition = async (low, high) => {
      const pivot = arr[high].value;
      let i = low - 1;

      for (let j = low; j < high; j++) {
        comparisons.value++;
        if (arr[j].value < pivot) {
          i++;
          swaps.value++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          setArray([...arr]);
          setStats({ comparisons: comparisons.value, swaps: swaps.value, algorithm: 'Quick Sort' });
          await new Promise(resolve => setTimeout(resolve, speed));
        }
      }
      swaps.value++;
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      setArray([...arr]);
      return i + 1;
    };

    const pi = await partition(start, end);
    await sortingAlgorithms.quickSort(arr, setArray, setStats, speed, start, pi - 1, comparisons, swaps);
    await sortingAlgorithms.quickSort(arr, setArray, setStats, speed, pi + 1, end, comparisons, swaps);
  },

  mergeSort: async (arr, setArray, setStats, speed) => {
    let comparisons = 0;
    let swaps = 0;

    const merge = async (left, mid, right) => {
      const leftArr = arr.slice(left, mid + 1);
      const rightArr = arr.slice(mid + 1, right + 1);
      let i = 0, j = 0, k = left;

      while (i < leftArr.length && j < rightArr.length) {
        comparisons++;
        if (leftArr[i].value <= rightArr[j].value) {
          arr[k++] = leftArr[i++];
        } else {
          arr[k++] = rightArr[j++];
        }
        swaps++;
        setArray([...arr]);
        setStats({ comparisons, swaps, algorithm: 'Merge Sort' });
        await new Promise(resolve => setTimeout(resolve, speed));
      }

      while (i < leftArr.length) {
        arr[k++] = leftArr[i++];
        swaps++;
        setArray([...arr]);
        await new Promise(resolve => setTimeout(resolve, speed));
      }

      while (j < rightArr.length) {
        arr[k++] = rightArr[j++];
        swaps++;
        setArray([...arr]);
        await new Promise(resolve => setTimeout(resolve, speed));
      }
    };

    const mergeSortHelper = async (left, right) => {
      if (left < right) {
        const mid = Math.floor((left + right) / 2);
        await mergeSortHelper(left, mid);
        await mergeSortHelper(mid + 1, right);
        await merge(left, mid, right);
      }
    };

    await mergeSortHelper(0, arr.length - 1);
  },
};

// ==================== BST Visualizer Component ====================
const BSTVisualizer = () => {
  const [tree, setTree] = useState(new BinarySearchTree());
  const [inputValue, setInputValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [logs, setLogs] = useState([]);
  const [highlightedNodes, setHighlightedNodes] = useState([]);
  const canvasRef = useRef(null);

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
  };

  const getTreeDepth = (node) => {
    if (!node) return 0;
    return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right));
  };

  const calculatePositions = (node, x, y, level, spacing) => {
    if (!node) return;
    node.x = x;
    node.y = y;
    const offset = spacing / Math.pow(2, level);
    if (node.left) calculatePositions(node.left, x - offset, y + 70, level + 1, spacing);
    if (node.right) calculatePositions(node.right, x + offset, y + 70, level + 1, spacing);
  };

  const drawTree = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    
    const depth = getTreeDepth(tree.root);
    const canvasHeight = Math.max(500, depth * 70 + 100);
    canvas.height = canvasHeight;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!tree.root) return;

    calculatePositions(tree.root, canvas.width / 2, 50, 1, canvas.width / 3);

    const drawNode = (node) => {
      if (!node) return;

      // Draw edges
      if (node.left) {
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(node.left.x, node.left.y);
        ctx.stroke();
      }
      if (node.right) {
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(node.right.x, node.right.y);
        ctx.stroke();
      }

      // Draw node
      ctx.fillStyle = highlightedNodes.includes(node.value) ? '#ec4899' : '#6366f1';
      ctx.beginPath();
      ctx.arc(node.x, node.y, 25, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.value, node.x, node.y);

      drawNode(node.left);
      drawNode(node.right);
    };

    drawNode(tree.root);
  };

  useEffect(() => {
    drawTree();
  }, [tree, highlightedNodes]);

  const handleInsert = () => {
    const value = parseInt(inputValue);
    if (isNaN(value)) {
      addLog('❌ 유효한 숫자를 입력하세요', 'error');
      return;
    }
    const newTree = new BinarySearchTree();
    newTree.root = tree.root;
    const success = newTree.insert(value);
    if (success) {
      setTree(newTree);
      addLog(`${value} 삽입 성공`, 'success');
    } else {
      addLog(`${value}는 이미 존재합니다`, 'warning');
    }
    setInputValue('');
  };

  const handleSearch = async () => {
    const value = parseInt(searchValue);
    if (isNaN(value)) {
      addLog('유효한 숫자를 입력하세요', 'error');
      return;
    }
    const result = tree.search(value);
    
    for (let i = 0; i < result.path.length; i++) {
      setHighlightedNodes([result.path[i]]);
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    if (result.found) {
      addLog(`${value} 찾음! 경로: ${result.path.join(' → ')}`, 'success');
    } else {
      addLog(`${value}를 찾을 수 없습니다. 탐색 경로: ${result.path.join(' → ')}`, 'error');
    }
    
    setTimeout(() => setHighlightedNodes([]), 2000);
    setSearchValue('');
  };

  const handleTraversal = (type) => {
    if (!tree.root) {
      addLog('트리가 비어있습니다. 먼저 값을 삽입하세요.', 'warning');
      return;
    }

    let result = [];
    switch(type) {
      case 'inorder':
        result = tree.inorder();
        addLog(`Inorder: [${result.join(', ')}]`, 'info');
        break;
      case 'preorder':
        result = tree.preorder();
        addLog(`Preorder: [${result.join(', ')}]`, 'info');
        break;
      case 'postorder':
        result = tree.postorder();
        addLog(`Postorder: [${result.join(', ')}]`, 'info');
        break;
    }
  };

  const handleRandom = () => {
    const newTree = new BinarySearchTree();
    const values = [];
    for (let i = 0; i < 10; i++) {
      const val = Math.floor(Math.random() * 100);
      if (!values.includes(val)) {
        values.push(val);
        newTree.insert(val);
      }
    }
    setTree(newTree);
    addLog(`랜덤 트리 생성: ${values.join(', ')}`, 'info');
  };

  return (
    <div>
      <div className="controls">
        <div className="control-group">
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="값 입력"
            className="input-field"
            onKeyPress={(e) => e.key === 'Enter' && handleInsert()}
          />
          <button onClick={handleInsert} className="btn">삽입</button>
          <input
            type="number"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="검색"
            className="input-field"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn btn-success">검색</button>
          <button onClick={handleRandom} className="btn">랜덤 생성</button>
        </div>
        <div className="control-group">
          <button onClick={() => handleTraversal('inorder')} className="btn">Inorder</button>
          <button onClick={() => handleTraversal('preorder')} className="btn">Preorder</button>
          <button onClick={() => handleTraversal('postorder')} className="btn">Postorder</button>
          <button onClick={() => { setTree(new BinarySearchTree()); setLogs([]); }} className="btn btn-danger">초기화</button>
        </div>
      </div>

      <div className="canvas-container canvas-scrollable">
        <canvas ref={canvasRef} className="canvas-element" />
        {!tree.root && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '1.1rem'
          }}>
            <div style={{ marginBottom: '1rem', fontSize: '1.5rem', fontWeight: '600' }}>트리가 비어있습니다</div>
            <div style={{ fontSize: '0.9rem' }}>
              값을 입력하고 '삽입' 버튼을 누르거나 '랜덤 생성'을 클릭하세요
            </div>
          </div>
        )}
      </div>

      <div className="log-container">
        <h3 className="log-title">작업 로그</h3>
        {logs.slice(-10).reverse().map((log, idx) => (
          <div key={idx} className={`log-entry ${log.type}`}>
            {log.message}
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== Sorting Visualizer Component ====================
const SortingVisualizer = () => {
  const [array, setArray] = useState([]);
  const [arraySize, setArraySize] = useState(20);
  const [speed, setSpeed] = useState(50);
  const [isSorting, setIsSorting] = useState(false);
  const [stats, setStats] = useState({ comparisons: 0, swaps: 0, algorithm: '' });

  const generateArray = () => {
    const newArray = [];
    for (let i = 0; i < arraySize; i++) {
      newArray.push({
        value: Math.floor(Math.random() * 400) + 10,
        color: '#6366f1'
      });
    }
    setArray(newArray);
    setStats({ comparisons: 0, swaps: 0, algorithm: '' });
  };

  useEffect(() => {
    generateArray();
  }, [arraySize]);

  const handleSort = async (algorithm) => {
    if (isSorting) return;
    setIsSorting(true);
    setStats({ comparisons: 0, swaps: 0, algorithm: '' });
    
    const arrayCopy = [...array];
    await sortingAlgorithms[algorithm](arrayCopy, setArray, setStats, speed);
    
    setIsSorting(false);
  };

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">배열 크기</div>
          <div className="stat-value">{arraySize}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">비교 횟수</div>
          <div className="stat-value">{stats.comparisons}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">교환 횟수</div>
          <div className="stat-value">{stats.swaps}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">알고리즘</div>
          <div className="stat-value-normal">
            {stats.algorithm || 'None'}
          </div>
        </div>
      </div>

      <div className="controls">
        <div className="control-group">
          <label>배열 크기: {arraySize}</label>
          <input
            type="range"
            min="5"
            max="50"
            value={arraySize}
            onChange={(e) => setArraySize(parseInt(e.target.value))}
            disabled={isSorting}
            className="range-slider"
          />
        </div>
        <div className="control-group">
          <label>속도: {101 - speed}ms</label>
          <input
            type="range"
            min="1"
            max="100"
            value={101 - speed}
            onChange={(e) => setSpeed(101 - parseInt(e.target.value))}
            disabled={isSorting}
            className="range-slider"
          />
        </div>
        <div className="control-group">
          <button onClick={() => handleSort('bubbleSort')} disabled={isSorting} className="btn">
            Bubble Sort
          </button>
          <button onClick={() => handleSort('quickSort')} disabled={isSorting} className="btn">
            Quick Sort
          </button>
          <button onClick={() => handleSort('mergeSort')} disabled={isSorting} className="btn">
            Merge Sort
          </button>
          <button onClick={generateArray} disabled={isSorting} className="btn btn-success">
            새 배열 생성
          </button>
        </div>
      </div>

      <div className="canvas-container">
        <div className="array-bars-container">
          {array.map((item, idx) => (
            <div
              key={idx}
              className="array-bar"
              style={{
                width: `${Math.max(600 / arraySize, 10)}px`,
                height: `${item.value}px`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================== Graph Visualizer Component ====================
const GraphVisualizer = () => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [logs, setLogs] = useState([]);
  const canvasRef = useRef(null);

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
  };

  const generateRandomGraph = () => {
    const newNodes = [];
    const numNodes = 8;
    const centerX = 400;
    const centerY = 250;
    const radius = 180;

    for (let i = 0; i < numNodes; i++) {
      const angle = (2 * Math.PI * i) / numNodes;
      newNodes.push({
        id: i,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        label: String.fromCharCode(65 + i)
      });
    }

    const newEdges = [];
    for (let i = 0; i < numNodes; i++) {
      const connections = Math.floor(Math.random() * 2) + 1;
      for (let j = 0; j < connections; j++) {
        const target = Math.floor(Math.random() * numNodes);
        if (target !== i && !newEdges.some(e => 
          (e.from === i && e.to === target) || (e.from === target && e.to === i)
        )) {
          newEdges.push({
            from: i,
            to: target,
            weight: Math.floor(Math.random() * 10) + 1
          });
        }
      }
    }

    setNodes(newNodes);
    setEdges(newEdges);
    setSelectedNodes([]);
    addLog(`${numNodes}개 노드와 ${newEdges.length}개 엣지로 그래프 생성`, 'success');
  };

  const drawGraph = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = 500;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw edges
    edges.forEach(edge => {
      const from = nodes[edge.from];
      const to = nodes[edge.to];
      
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();

      // Draw weight
      const midX = (from.x + to.x) / 2;
      const midY = (from.y + to.y) / 2;
      ctx.fillStyle = '#ec4899';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(edge.weight, midX, midY);
    });

    // Draw nodes
    nodes.forEach(node => {
      ctx.fillStyle = selectedNodes.includes(node.id) ? '#ec4899' : '#6366f1';
      ctx.beginPath();
      ctx.arc(node.x, node.y, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label, node.x, node.y);
    });
  };

  useEffect(() => {
    if (nodes.length === 0) generateRandomGraph();
    drawGraph();
  }, [nodes, edges, selectedNodes]);

  const bfs = async (startIdx) => {
    const visited = new Set();
    const queue = [startIdx];
    visited.add(startIdx);

    while (queue.length > 0) {
      const current = queue.shift();
      setSelectedNodes([current]);
      addLog(`BFS 방문: ${nodes[current].label}`, 'info');
      await new Promise(resolve => setTimeout(resolve, 800));

      edges.forEach(edge => {
        const next = edge.from === current ? edge.to : edge.from === current ? edge.to : -1;
        if (next !== -1 && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      });
    }
    setSelectedNodes([]);
  };

  const dfs = async (startIdx, visited = new Set()) => {
    visited.add(startIdx);
    setSelectedNodes([startIdx]);
    addLog(`DFS 방문: ${nodes[startIdx].label}`, 'info');
    await new Promise(resolve => setTimeout(resolve, 800));

    for (const edge of edges) {
      const next = edge.from === startIdx ? edge.to : edge.to === startIdx ? edge.from : -1;
      if (next !== -1 && !visited.has(next)) {
        await dfs(next, visited);
      }
    }
    setSelectedNodes([]);
  };

  return (
    <div>
      <div className="controls">
        <div className="control-group">
          <button onClick={generateRandomGraph} className="btn">랜덤 그래프 생성</button>
          <button onClick={() => bfs(0)} className="btn btn-success">
            BFS (너비 우선 탐색)
          </button>
          <button onClick={() => dfs(0)} className="btn btn-success">
            DFS (깊이 우선 탐색)
          </button>
        </div>
      </div>

      <div className="canvas-container">
        <canvas ref={canvasRef} className="canvas-element" style={{ height: '500px' }} />
      </div>

      <div className="log-container">
        <h3 className="log-title">탐색 로그</h3>
        {logs.slice(-8).reverse().map((log, idx) => (
          <div key={idx} className="log-entry info">
            {log.message}
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== Stack & Queue Visualizer ====================
const StackQueueVisualizer = () => {
  const [stack, setStack] = useState([]);
  const [queue, setQueue] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
  };

  const pushStack = () => {
    if (!inputValue) return;
    setStack([...stack, inputValue]);
    addLog(`Stack Push: ${inputValue}`, 'success');
    setInputValue('');
  };

  const popStack = () => {
    if (stack.length === 0) {
      addLog('Stack이 비어있습니다', 'error');
      return;
    }
    const popped = stack[stack.length - 1];
    setStack(stack.slice(0, -1));
    addLog(`Stack Pop: ${popped}`, 'info');
  };

  const enqueue = () => {
    if (!inputValue) return;
    setQueue([...queue, inputValue]);
    addLog(`Queue Enqueue: ${inputValue}`, 'success');
    setInputValue('');
  };

  const dequeue = () => {
    if (queue.length === 0) {
      addLog('Queue가 비어있습니다', 'error');
      return;
    }
    const dequeued = queue[0];
    setQueue(queue.slice(1));
    addLog(`Queue Dequeue: ${dequeued}`, 'info');
  };

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Stack 크기</div>
          <div className="stat-value">{stack.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Queue 크기</div>
          <div className="stat-value">{queue.length}</div>
        </div>
      </div>

      <div className="controls">
        <div className="control-group">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="값 입력"
            className="input-field"
            onKeyPress={(e) => e.key === 'Enter' && pushStack()}
          />
          <button onClick={pushStack} className="btn">Stack Push</button>
          <button onClick={popStack} className="btn btn-danger">Stack Pop</button>
          <button onClick={enqueue} className="btn btn-success">Queue Enqueue</button>
          <button onClick={dequeue} className="btn btn-danger">Queue Dequeue</button>
        </div>
      </div>

      <div className="stack-queue-container">
        <div className="stack-queue-box">
          <h3 className="stack-queue-title">Stack (LIFO)</h3>
          <div className="stack-queue-content">
            <div className="stack-items">
              {stack.map((item, idx) => (
                <div key={idx} className="stack-queue-item">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="stack-queue-box">
          <h3 className="stack-queue-title">Queue (FIFO)</h3>
          <div className="stack-queue-content">
            <div className="queue-items">
              {queue.map((item, idx) => (
                <div key={idx} className="stack-queue-item">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="log-container">
        <h3 className="log-title">작업 로그</h3>
        {logs.slice(-10).reverse().map((log, idx) => (
          <div key={idx} className={`log-entry ${log.type}`}>
            {log.message}
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== Main App Component ====================
const AlgorithmVisualizer = () => {
  const [activeTab, setActiveTab] = useState('bst');

  const tabs = [
    { id: 'bst', name: 'Binary Search Tree', component: BSTVisualizer },
    { id: 'sort', name: '정렬 알고리즘', component: SortingVisualizer },
    { id: 'graph', name: '그래프 탐색', component: GraphVisualizer },
    { id: 'stack-queue', name: 'Stack & Queue', component: StackQueueVisualizer },
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div className="visualizer-container">
      <header className="visualizer-header">
        <div className="header-content">
          <div>
            <h1 className="header-title">Algorithm Visualizer</h1>
            <div className="header-subtitle">
              자료구조 & 알고리즘 시각화 플랫폼
            </div>
          </div>
        </div>
      </header>

      <div className="main-content">
        <div className="tabs">
          {tabs.map(tab => (
            <div
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.name}
            </div>
          ))}
        </div>

        <div className="fade-in">
          {ActiveComponent && <ActiveComponent />}
        </div>
      </div>
    </div>
  );
};

export default AlgorithmVisualizer;