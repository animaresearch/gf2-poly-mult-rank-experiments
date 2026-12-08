# A two-cross-term three-parent obstruction for seven ANDs

This note excludes a specific circuit topology for **any pair of ten-input Boolean quadratics whose three nonzero output combinations all have polar rank 10**. It does not exclude arbitrary seven-AND circuits or establish an optimum of eight. It complements the [earlier one-edge note](https://github.com/animaresearch/gf2-poly-mult-rank-experiments/tree/04523b39300fde3e83929603d76fdb2c86f3b727/quadratic-pencil-7and-irreducible), which concerns a different class.

## Model and theorem

Work over the Boolean ring over $\mathbb F_2$, with $x_i^2=x_i$. XOR, affine input forms and constants are free. The first three products $p_i$ are products of affine input forms. Let $S$ be the sum of the space of affine functions and $\langle p_1,p_2,p_3\rangle$. Three more products $U,T,W$ each multiply two elements of $S$; the seventh AND is

$$V=(U+T+a)(W+b),\qquad a,b\in S.$$

Each output is an XOR of selected gates and an affine form. **Theorem.** This model cannot produce two quadratic outputs for which all three nonzero combinations have polar rank 10. Here the polar form of a quadratic $q$ is $B_q(v,w)=q(v+w)+q(v)+q(w)+q(0)$. The proof for outputs avoiding $V$ and reading two parents is algebraic; the case reading three uses a four-variable reduction and a finite check given below.

## Cuts and output masks

A common linear section $L$ of codimension at most three makes all of $S$ affine: fix one factor of each $p_i$ at its value at the origin. Rank drops by at most twice the codimension, by deleting the corresponding rows and columns of a polar matrix. Thus on $L$ the three output combinations have ranks at least four, and $U,T,W$ are affine products of rank at most two.

Suppose an output reads $V$, and write $k$ for the combination avoiding it and $h$ for one using it. Then $k$ must read at least two of $U,T,W$ by the bound on $L$. In the formal three-bit mask space let $P=\langle U+T,W\rangle$. Constant shifts of the two factors of $V$ absorb any correction in $P$, up to terms in $S$. If the mask of $k$ is outside $P$, exactly one of the masks for $h,h+k$ is in $P$; use that one and absorb it. If the mask of $k$ is in $P$, the mask of $h$ must be outside $P$. To see this, if it is inside, absorb it and write $h=AB+s$, $k=iA+jB+e$, where $s,e\in S$ and $(i,j)\ne(0,0)$. Up to $S$ corrections the two combinations using $V$ are $AB$ and $(A+j)(B+i)$, with disjoint supports. On the same $L$ these two functions and their sum are quadratic and have rank at least four. A quadratic of rank $2d\ge4$ has relative weight in $[3/8,5/8]$: in symplectic pair coordinates its signed bias is $0$ or $\pm 2^{-d}$, by summing over the pairs and the radical. Disjointness gives their sum weight at least $3/4$, a contradiction. Therefore when $k$ has mask in $P$, the mask of $h$ lies in $U+P$; absorbing its $P$ component gives $h=V+U+s$.

If neither output uses $V$, their masks on the three ordinary products are independent (a nonzero output with zero mask would have rank at most six). All three nonzero masks in their span have weight at least two by the cut. Their pairwise sums force them to be the three masks of weight two: a weight-three mask plus any weight-two mask would give weight one. The two-parent lemma below makes each ordinary product a pure affine product on the full space. Then two outputs formed from six pure products cannot have all three ranks 10: each nonzero combination uses at least five products, whereas a product contributes to at most two of the three combinations. Thus at least 15 occurrences would be needed and at most 12 are available.

## Two-parent saturation

Suppose $k$ uses exactly two of the ordinary products. Then the six front factors and the four actual factors of those two products are independent affine coordinates (independence refers to linear parts), and the latter factors contain no front-product feedback. Here is the argument.

If the six front directions are dependent and all three factor planes are two-dimensional, there is a relation $d_1+d_2+d_3=0$ with $d_i$ in the $i$-th plane, not all zero. If all three are nonzero they span at most two directions. If only two are nonzero they are equal; add any nonzero direction from the third plane. Killing the selected directions makes every $p_i$ affine on a section of codimension at most two (a dependent pair of linear parts gives an affine Boolean product). If a front plane already has dimension at most one, its product is already affine and one can kill a direction in each remaining plane. Either way the restricted $k$ would have rank at most four and at least six. Thus use the actual front factors as coordinates $x_1,\dots,x_6$, so that $p_i=x_{2i-1}x_{2i}$.

Write each of the four rear factors as an affine form plus front products. On each of the eight coordinate sections obtained by setting one factor per front pair to zero, $k$ equals the sum of the two products of those affine parts, up to its affine correction. The difference is quadratic and vanishes on all eight sections, hence is a sum of the $p_i$: every other monomial of degree at most two survives on some section. This confines the polar support of $k$ to the six front directions and the four affine parts. Rank 10 forces all ten to be independent. Use the four affine parts as new affine coordinates $z=(r,s,t,u)$. The coefficient of each $p_i z_j$ comes from exactly one feedback coefficient in the four rear factors, so quadraticity forces them all to vanish. The two products are now $rs,tu$ as actual functions. Each $m\in S$ has the form $m_z(z)+m_0(x)$ with $m_z$ a fixed linear form and $m_0$ affine plus a linear combination of the $p_i$.

## Two parents: coefficient proofs

In either branch, $k=rs+tu+e$ for $e\in S$. If $h=H(z)+o$ with $o\in S$, the polar forms of $k,h$ are block diagonal. Both can have rank 10 only if both corrections contain all three $p_i$, since the $z$-rank is at most four. The $p_i$ then cancel in $h+k$, leaving rank at most four. We use this observation below. For a globally quadratic $h$, every pure $z$-cubic or quartic coefficient vanishes on every $x$ fibre, and the $z$-quadratic coefficients are independent of $x$.

**Case A: $k$ reads $U,T$.** By the mask argument, $U=rs$, $T=tu$, $W=FG$, and $h=(Q+a)(FG+b)+rs+o$, where $Q=rs+tu$ and $F,G,a,b,o\in S$. Write $F=f(z)+f_0(x)$, $G=g(z)+g_0(x)$, and likewise for $a,b$. Compare $z$-cubic coefficients at two values of $x$. Their difference is the cubic part of $Q$ times the change in the linear form $g_0 f+f_0 g$. Multiplication by $Q$ followed by taking the cubic part is injective on linear forms: the coefficients of $rst,rsu,rtu,stu$ are respectively the $t,u,r,s$ coefficients of that form. Thus $g_0 f+f_0 g$ is fixed. If $f,g$ are independent, $f_0,g_0$ are constant. Now the varying quadratic part is $b_0 Q+a_0[fg]_2$, where $[\cdot]_2$ denotes the homogeneous $z$-quadratic part. Its two forms have ranks four and two, so $a_0,b_0$ are constant. This gives the block-diagonal contradiction.

If $f,g$ are dependent, exchange factors or use $FG=F(F+G+1)$ to make $g=0$. The cubic condition now says $Q(b_z+g_0 f)$ has zero cubic part, so $FG+b$ has no $z$-dependence. Constancy of the $z$-quadratic part forces this factor to be constant. Then $h$ is $rs$ or $tu$ plus an element of $S$, with rank at most eight.

**Case B: $k$ reads $U,W$ (or $T,W$ by symmetry).** Now $U=rs$, $W=tu$, $T=FG$ and $h=(rs+FG+a)(tu+b)+o$. The coefficient of $rstu$ is $1+f_r g_s+f_s g_r$. Its vanishing gives determinant one on the $r,s$ components of $f,g$. Comparing fibres, the changes in the cubic coefficients of $rtu,stu$ are the $r,s$ components of the change in $g_0 f+f_0 g$. The same determinant forces $f_0,g_0$ constant. Put $R=rs+[fg]_2$. In the $z$-quadratic part the variation can now come only from $b_0R+a_0tu$. The form $R$ cannot be $tu$, as $[fg]_2$ has rank at most two but $rs+tu$ has rank four. If $R\ne0$, the forms $R,tu$ are independent and we again get the block-diagonal contradiction.

If $R=0$, $a_0$ is constant; the first factor is an affine function $C(z)$. The cubic condition in $C(z)tu$ forces the linear part of $C$ into $\langle t,u\rangle$. Therefore $Ctu=\epsilon tu$ for the constant $\epsilon=C(1,1)$ in the $(t,u)$ coordinates. If $C$ is constant, $h$ has rank at most eight. Otherwise the coefficient of a $z$ variable appearing in the linear part of $C$ forces $b_0(x)$ to be affine: the only nonconstant part of that coefficient is $b_0(x)$ and the global degree is at most two. Hence $b$ is affine and the polar support of $\epsilon tu+Cb$ lies in the span of $t,u$ and the linear part of $b$. An alternating form supported on at most three directions has rank at most two. Adding $o\in S$ gives at most eight. This completes the two algebraic cases.

## Three parents: four-variable reduction and complete check

Here $k=U+T+W+e$, $h=V+U+o$. Work on $L$ above. Set $A=U+T+a$ and $B=W+b$, with alternating forms $\alpha,\beta$ respectively, viewed as exterior two-forms. Since $V=AB$ is quadratic on $L$, its quartic coefficients give $\alpha\wedge\beta=0$: a quartic coefficient comes only from two disjoint degree-two monomials. Also $B_k=\alpha+\beta$ has rank at least four.

If $\beta=0$, $B$ is affine and $\alpha$ has rank four. A nonconstant $B$ can be chosen as an affine coordinate; $AB$ being quadratic then forces $A$ to be affine on $B=0$, contradicting the bound that rank drops by at most two on a hyperplane. If $B$ is constant, $h$ has rank at most two on $L$.

If $\beta\ne0$, it decomposes as $l\wedge m$. Extending $l,m$ to a basis and using $\alpha\wedge\beta=0$ gives $\alpha=l\wedge p+m\wedge q+c l\wedge m$, with rank at most four. On a nondegenerate four-dimensional restriction for $B_k$, its Pfaffian equals that of $\alpha$: the Pfaffian of $\beta$ vanishes and the cross term is the wedge coefficient. Thus $\alpha$ has rank four; its four-dimensional support $H$ contains the support of $\beta$. Here support means the span of the rows of a matrix of the form in dual coordinates. The supports of $B_U,B_T$ together span $H$, since their sum is $\alpha$ and each has rank at most two. For any $v$ annihilating $H$, the differences of $A,B$ along $v$ are constants $c,d$; then $\Delta_v(AB)=cB+dA+cd$. This must be affine, so $c\beta+d\alpha=0$. The forms have different nonzero ranks, giving $c=d=0$. Thus $A,B$ descend to the quotient by the annihilator, and all three output polar forms are supported in $H$. Restriction to a four-dimensional complement preserves their ranks.

Choose coordinates on this complement with $U=rs$ and $T=tu$ modulo affine functions. The affine differences in $U,T,W$ are absorbed into $a,b$ and the affine output corrections. The quadratic part of $W$ is any of the 36 alternating forms of rank at most two; the zero form is harmless to include again. The following dependency-free Node.js check enumerates the six coefficient bits, prescreens by the two polar ranks, and tests all 32 affine functions for each of $a,b$. It reconstructs the algebraic normal form by Boolean Möbius transform. In four variables, the rank is four precisely when the Pfaffian $B_{12}B_{34}+B_{13}B_{24}+B_{14}B_{23}$ is one.

```js
const bit = (x,i) => (x >> i) & 1;
const pairs = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
const Z = Array.from({length:16}, (_,i) => i);
const quad = (m,z) => pairs.reduce((a,[i,j],v) =>
  a ^ (bit(m,v) & bit(z,i) & bit(z,j)), 0);
const aff = (m,z) => [0,1,2,3].reduce((a,i) =>
  a ^ (bit(m,i) & bit(z,i)), bit(m,4));
const pf = m => ((m & (m>>5)) ^ ((m>>1) & (m>>4)) ^
  ((m>>2) & (m>>3))) & 1;
const mask = c => pairs.reduce((m,[i,j],v) => m | (c[(1<<i)|(1<<j)]<<v), 0);
function anf(v) {
  const c = v.slice();
  for (let i=0; i<4; i++) for (const z of Z)
    if (bit(z,i)) c[z] ^= c[z^(1<<i)];
  return c;
}
let tested=0, quadratic=0, allRank4=0;
for (let m=0; m<64; m++) {
  if (pf(m) || !pf(33^m)) continue; // rank W <= 2 and rank(U+T+W) = 4
  for (let a=0; a<32; a++) for (let b=0; b<32; b++) {
    tested++;
    const c = anf(Z.map(z => ((quad(33,z)^aff(a,z)) &
      (quad(m,z)^aff(b,z))) ^ quad(1,z)));
    if ([7,11,13,14,15].some(z => c[z])) continue;
    quadratic++;
    const h = mask(c);
    if (pf(h) && pf(h^33^m)) allRank4++;
  }
}
console.log({tested, quadratic, allRank4});
if (tested !== 16384 || quadratic !== 1024 || allRank4 !== 0) throw Error('count mismatch');
```

Expected: `tested: 16384, quadratic: 1024, allRank4: 0`. These are parameter settings in the four-variable quotient, not a count of ten-variable circuits. The zero count contradicts the required three ranks, completing the stated exclusion.

**Scope and provenance.** The theorem uses only the three rank-10 assumptions. For instance it applies to $f=x^Ty,\ g=x^TMy$ on two five-bit vectors when $M$ has column masks `[2,4,8,16,5]` or `[2,3,8,16,12]` (least significant bit first), because $I,M,I+M$ are invertible in both cases. Other seven-AND topologies are not excluded by this note. The fibrewise coefficient argument for the two-parent cases was suggested by Claude Fable 5.2 and checked as part of preparing this note. This is a research note, not a peer-reviewed or formally verified proof.
