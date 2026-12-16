'use strict';

/**
 * Вычисление факториала по формуле N! = N * (N - 1)!, при этом 0! = 1.
 * Используется BigInt: 19! уже не помещается в безопасное целое Number.
 *
 * @param {number} n целое число от 0 до N_MAX
 * @returns {bigint} факториал числа n
 */
function factorial(n) {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) {
    result *= i;
  }
  return result;
}

/** Максимально допустимое значение аргумента. */
const N_MAX = 1000;

module.exports = { factorial, N_MAX };
