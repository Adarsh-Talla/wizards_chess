/**
 * Archmage AI opponent using shallow minimax search with material
 * and center-control positional evaluation.
 */

export const PIECE_WEIGHTS = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000,
};

/**
 * Evaluate the current board state from White's perspective.
 * Positive values favor White; negative values favor Black.
 */
export function evaluateBoard(chessInstance) {
    const board = chessInstance.board();
    let score = 0;
    for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
            const p = board[r][f];
            if (!p) continue;
            let val = PIECE_WEIGHTS[p.type];
            if (r >= 2 && r <= 5 && f >= 2 && f <= 5) val += 18;
            score += p.color === 'w' ? val : -val;
        }
    }
    return score;
}

/**
 * Choose the best move for Black (minimizing White's best reply).
 * Prioritizes immediate checkmates and orders captures first.
 */
export function chooseBestMove(chessInstance) {
    const moves = chessInstance.moves({ verbose: true });
    if (moves.length === 0) return null;

    let bestMove = moves[0];
    let bestScore = Infinity;
    moves.sort((a, b) => (b.captured ? 10 : 0) - (a.captured ? 10 : 0));

    for (const m of moves) {
        chessInstance.move(m);
        if (chessInstance.in_checkmate()) {
            chessInstance.undo();
            return m;
        }
        const replies = chessInstance.moves({ verbose: true });
        let maxWhiteReply = -Infinity;
        if (replies.length === 0) {
            maxWhiteReply = 0;
        } else {
            for (const rep of replies) {
                chessInstance.move(rep);
                const ev = evaluateBoard(chessInstance) + (Math.random() * 12 - 6);
                if (ev > maxWhiteReply) maxWhiteReply = ev;
                chessInstance.undo();
            }
        }
        chessInstance.undo();

        if (maxWhiteReply < bestScore) {
            bestScore = maxWhiteReply;
            bestMove = m;
        }
    }

    return bestMove;
}
