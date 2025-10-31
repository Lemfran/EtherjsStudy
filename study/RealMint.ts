import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

// 代币的基本 ABI（用于授权）
const erc20Abi = [
    "function approve(address spender, uint256 amount) external returns (bool)",
    "function balanceOf(address account) external view returns (uint256)",
    "function allowance(address owner, address spender) external view returns (uint256)"
];

// 使用Alchemy的Arbitrum RPC端点
const ARBITRUM_RPC_URL = 'https://arb-mainnet.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN';
const provider = new ethers.JsonRpcProvider(ARBITRUM_RPC_URL);

const Private_Key = process.env.PRIVATE_KEY_2;
if (!Private_Key) {
    throw new Error("PRIVATE_KEY_2 is not defined in environment variables");
}

// 创建钱包
const wallet = new ethers.Wallet(Private_Key, provider);
//代币地址
const addressUSDC = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';
const addressWETH = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';
// 合约地址
const ArbContract = '0xC36442b4a4522E871399CD717aBDD847Ab11FE88';

const abiUniswapV3 = [
     "function mint((address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min, address recipient, uint256 deadline) params) external returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)"
];

// 创建合约实例
const contractUniswapV3 = new ethers.Contract(ArbContract, abiUniswapV3, wallet);

// 创建代币实例
const token0Contract = new ethers.Contract(addressUSDC, erc20Abi, wallet);
const token1Contract = new ethers.Contract(addressWETH, erc20Abi, wallet);


const deadline = Math.floor(Date.now() / 1000) + 300; // 当前时间 + 5分钟（300秒）
const structMintParams = {
    token0: addressWETH, // address类型
    token1: addressUSDC, // address类型
    fee: 500, // uint24类型
    tickLower: -194000, // int24类型
    tickUpper: -193900, // int24类型
    amount0Desired: 0n, // uint256类型
    amount1Desired: 1000n, // uint256类型
    amount0Min: 0n, // uint256类型
    amount1Min: 0n, // uint256类型
    recipient: wallet.address, // address类型
    deadline: BigInt(deadline),// uint256类型
}

const main = async () => {
    try {
        // 1. 检查代币余额
        console.log("检查代币余额:");
        const balance0 = await token0Contract.balanceOf(wallet.address);
        const balance1 = await token1Contract.balanceOf(wallet.address);
        console.log(`USDC余额: ${ethers.formatUnits(balance0, 6)}`); // USDC 是6位小数
        console.log(`WETH余额: ${ethers.formatUnits(balance1, 18)}`); // WETH 是18位小数

        
        // 6. 发送交易
        console.log("\n发送交易...");
        const tx = await contractUniswapV3.mint(structMintParams, {
            gasLimit: 1000000,
        });
        
        console.log("交易已发送，等待确认...");
        const receipt = await tx.wait();
        
        console.log("\n交易成功！");
        console.log("交易哈希:", tx.hash);
        console.log("区块号:", receipt.blockNumber);
        console.log("确认数:", receipt.confirmations);
    } catch (error) {
        console.error("执行过程中出错:", error);
        
        // 检查合约是否正确部署
        try {
            console.log("\n验证合约地址...");
            const code = await provider.getCode(ArbContract);
            console.log(`合约代码大小: ${code.length} 字节`);
            if (code === "0x") {
                console.error("错误: 合约地址无效或合约未部署");
            } else {
                console.log("合约地址有效，但交易执行失败");
            }
        } catch (codeError) {
            console.error("无法验证合约地址:", codeError);
        }
    }
}

main()



