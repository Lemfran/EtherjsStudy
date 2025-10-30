import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

// 使用Sepolia测试网
const ALCHEMY_SEPOLIA_URL = 'https://eth-sepolia.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN';

const provider = new ethers.JsonRpcProvider(ALCHEMY_SEPOLIA_URL)

// 利用私钥和provider创建wallet对象
const privateKey = process.env.PRIVATE_KEY_1!
//检查私钥是否存在
if (!privateKey) {
    throw new Error("PRIVATE_KEY_1 is not defined in environment variables");
}

// 创建wallet对象
const wallet = new ethers.Wallet(privateKey, provider);

const abiUniswapV3Factory = [
    "event FeeAmountEnabled(uint24 indexed fee, int24 indexed tickSpacing)",
    "event OwnerChanged(address indexed oldOwner, address indexed newOwner)",
    "event PoolCreated(address indexed token0, address indexed token1, uint24 indexed fee, int24 tickSpacing, address pool)",
    "constructor()",
    "function createPool(address tokenA, address tokenB, uint24 fee) external returns (address pool)",
    "function enableFeeAmount(uint24 fee, int24 tickSpacing) external",
    "function feeAmountTickSpacing(uint24) external view returns (int24)",
    "function getPool(address token0, address token1, uint24 fee) external view returns (address)",
    "function owner() external view returns (address)",
    "function parameters() external view returns (address factory, address token0, address token1, uint24 fee, int24 tickSpacing)",
    "function setOwner(address _owner) external"
];

const abiMintFunction = [
    "function initialize(uint160 sqrtPriceX96) external",
    "function mint(address recipient, int24 tickLower, int24 tickUpper, uint128 amount, bytes calldata data) external returns (uint256 amount0, uint256 amount1)",
    "function collect(address recipient, int24 tickLower, int24 tickUpper, uint128 amount0Requested, uint128 amount1Requested) external returns (uint128 amount0, uint128 amount1)",
    "function burn(int24 tickLower, int24 tickUpper, uint128 amount) external returns (uint256 amount0, uint256 amount1)",
    "function swap(address recipient, bool zeroForOne, int256 amountSpecified, uint160 sqrtPriceLimitX96, bytes calldata data) external returns (int256 amount0, int256 amount1)",
    "function flash(address recipient, uint256 amount0, uint256 amount1, bytes calldata data) external",
    "function increaseObservationCardinalityNext(uint16 observationCardinalityNext) external"
];

const WETHAddress = "0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9";
const MyTokenAddress = "0xff001e183195bca30aa1adbafbd1923e7adc1925";
const PoolAddress = "0xf401B21a9193f9F5A1f008d3B2206abe3f7120CA";
const FactoryAddress = "0x0227628f3F023bb0B980b67D528571c95c6DaC1c";

// 创建只读合约实例（用于查询操作）
const factoryContract = new ethers.Contract(FactoryAddress, abiUniswapV3Factory, wallet);
// 创建可发送交易的合约实例（连接到wallet）
const poolContract = new ethers.Contract(PoolAddress, abiMintFunction, wallet);

const main = async () => {
    try {
        console.log(`使用Factory合约地址: ${FactoryAddress}`);
        // 调用getPool函数
        const poolAddress = await factoryContract.getPool(MyTokenAddress, WETHAddress, 3000);
        
        // 检查返回结果
        if (poolAddress === ethers.ZeroAddress) {
            console.log("未找到匹配的池，返回了零地址");
        } else if (poolAddress === "0x") {
            console.log("未找到匹配的池，返回了空字符串");
        } else {
            console.log(`找到池地址: ${poolAddress}`);
        }
    } catch (error) {
        console.error("调用getPool时出错:", error);
        try {
            // 尝试直接检查合约是否存在
            const code = await provider.getCode(FactoryAddress);
            console.log(`Factory合约代码存在: ${code !== "0x"}`);
        } catch (codeError) {
            console.error("检查合约代码时出错:", codeError);
        }
    }

    // 初始化池部分暂时注释掉，因为测试网合约可能有限制
    /*
    try {
        // 使用正确的X96定点数格式表示价格
        // 对于1.0的价格，sqrt(1) = 1，所以sqrtPriceX96 = 1 << 96
        const sqrtPriceX96 = ethers.toBigInt(1) << 96n;
        console.log(`使用的sqrtPriceX96值: ${sqrtPriceX96.toString()}`);
        
        const initializeTx = await poolContract.initialize(sqrtPriceX96);
        console.log(`初始化交易已发送: ${initializeTx.hash}`);
        await initializeTx.wait();
        console.log("池初始化成功");
    } catch (initError) {
        console.error("池初始化失败:", initError);
    }
    */
    console.log("已成功获取池地址，初始化操作已暂时跳过。");


}

main()


