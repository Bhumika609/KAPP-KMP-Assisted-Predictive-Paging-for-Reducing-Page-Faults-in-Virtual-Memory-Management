# kapp_core.py
# Safe algorithmic core for KAPP: LRU/FIFO + KMP predictive layer
import collections

def compute_lps(pattern):
    lps = [0] * len(pattern)
    length = 0
    i = 1
    while i < len(pattern):
        if pattern[i] == pattern[length]:
            length += 1
            lps[i] = length
            i += 1
        else:
            if length:
                length = lps[length-1]
            else:
                lps[i] = 0
                i += 1
    return lps

def kmp_search(text, pattern):
    if not pattern or not text:
        return []
    lps = compute_lps(pattern)
    res = []
    i = j = 0
    while i < len(text):
        if text[i] == pattern[j]:
            i += 1; j += 1
            if j == len(pattern):
                res.append(i - j)
                j = lps[j-1]
        else:
            if j: j = lps[j-1]
            else: i += 1
    return res

class PageTableSimulator:
    def __init__(self, num_frames, base_policy='LRU', use_kmp=False, kmp_window=4, action='prefetch'):
        self.num_frames = int(num_frames)
        self.base_policy = base_policy.upper()
        self.use_kmp = bool(use_kmp)
        self.kmp_window = max(1, int(kmp_window))
        self.action = action
        self.reset()

    def reset(self):
        self.frames = []
        self.page_faults = 0
        self.history = []
        self.lru_order = collections.OrderedDict()
        self.fifo_queue = collections.deque()
        self.protected = set()
        self.trace_frames = []  # snapshots for animation

    def _evict(self):
        if self.base_policy == 'LRU':
            for p in list(self.lru_order.keys()):
                if p not in self.protected:
                    victim = p
                    break
            else:
                victim = next(iter(self.lru_order))
            self.lru_order.pop(victim, None)
            if victim in self.frames:
                self.frames.remove(victim)
            try:
                self.fifo_queue.remove(victim)
            except ValueError:
                pass
            return victim
        else:
            for _ in range(len(self.fifo_queue)):
                p = self.fifo_queue[0]
                if p not in self.protected:
                    victim = p
                    break
                else:
                    self.fifo_queue.rotate(-1)
            else:
                victim = self.fifo_queue[0]
            try:
                self.fifo_queue.remove(victim)
            except ValueError:
                pass
            if victim in self.frames:
                self.frames.remove(victim)
            self.lru_order.pop(victim, None)
            return victim

    def _admit(self, page):
        if len(self.frames) >= self.num_frames:
            self._evict()
        if page not in self.frames:
            self.frames.append(page)
        if self.base_policy == 'LRU':
            if page in self.lru_order:
                self.lru_order.pop(page, None)
            self.lru_order[page] = None
        else:
            self.fifo_queue.append(page)
            self.lru_order[page] = None

    def _touch(self, page):
        if self.base_policy == 'LRU':
            if page in self.lru_order:
                self.lru_order.pop(page, None)
            self.lru_order[page] = None

    def _predict_next(self):
        w = self.kmp_window
        if len(self.history) < w:
            return None
        pattern = self.history[-w:]
        text = self.history[:-w]
        if not text:
            return None
        occ = kmp_search(text, pattern)
        if not occ:
            return None
        idx = occ[-1]
        next_index = idx + w
        if next_index < len(self.history):
            return self.history[next_index]
        else:
            return None

    def access_page(self, page):
        predicted = None
        if self.use_kmp:
            predicted = self._predict_next()
            if predicted is not None:
                if self.action == 'prefetch':
                    if predicted not in self.frames:
                        if len(self.frames) >= self.num_frames:
                            self._evict()
                        self.frames.append(predicted)
                        if self.base_policy == 'LRU':
                            if predicted in self.lru_order:
                                self.lru_order.pop(predicted, None)
                            self.lru_order[predicted] = None
                        else:
                            self.fifo_queue.append(predicted)
                elif self.action == 'protect':
                    self.protected.add(predicted)

        hit = page in self.frames
        if hit:
            self._touch(page)
        else:
            self.page_faults += 1
            self._admit(page)

        self.history.append(page)
        self.trace_frames.append(list(self.frames))
        if self.action == 'protect' and self.protected:
            self.protected.clear()

    def run_reference_string(self, ref):
        self.reset()
        for p in ref:
            self.access_page(p)
        return {'faults': self.page_faults, 'trace_frames': self.trace_frames}

def run_kapp_simulation(ref, frames_list, base_policy='LRU', use_kmp=True, kmp_window=4, action='prefetch'):
    results = {'frames': [], 'base_faults': [], 'kapp_faults': [], 'traces': {}}
    for f in frames_list:
        sim_base = PageTableSimulator(f, base_policy=base_policy, use_kmp=False)
        rbase = sim_base.run_reference_string(ref)
        sim_kapp = PageTableSimulator(f, base_policy=base_policy, use_kmp=use_kmp, kmp_window=kmp_window, action=action)
        rkapp = sim_kapp.run_reference_string(ref)
        results['frames'].append(f)
        results['base_faults'].append(rbase['faults'])
        results['kapp_faults'].append(rkapp['faults'])
        # store traces for a representative frame size (first)
        results['traces'][str(f)] = {'base': rbase['trace_frames'], 'kapp': rkapp['trace_frames']}
    return results
